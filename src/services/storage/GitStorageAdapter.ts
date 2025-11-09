import type { StorageAdapter, GitConfig, SearchOptions, SearchResult, StorageMetadata, FileChange } from './StorageAdapter'
import type { Note, NoteMetadata, Attachment } from '@/models'
import { StorageType } from '@/models/StorageBackend'
import { NoteNotFoundError, StorageError, FileTooLargeError, FileNotFoundError, SyncError } from './StorageErrors'
import { noteToMarkdown, markdownToNote, getContentSize } from '@/utils/fileUtils'
import { sanitizePath, validatePath, joinPaths } from '@/utils/pathUtils'
import git from 'isomorphic-git'
import http from 'isomorphic-git/http/web'

/**
 * GitStorageAdapter using isomorphic-git for version-controlled storage
 * 
 * This adapter stores notes in a Git repository with automatic version control.
 * Supports local and remote repositories with sync capabilities.
 */
export class GitStorageAdapter implements StorageAdapter {
  readonly id = 'git-storage'
  readonly displayName = 'Git Repository'
  readonly type: StorageType = StorageType.Git
  readonly supportsSync = true

  private config: GitConfig | null = null
  private fs: any = null // File system abstraction
  private notes: Map<string, Note> = new Map()
  private changeCallbacks: Array<(changes: FileChange[]) => void> = []
  private readonly maxFileSize = 10 * 1024 * 1024 // 10MB default

  async isAvailable(): Promise<boolean> {
    // Check if we have file system access and git is available
    return typeof git !== 'undefined'
  }

  /**
   * Initialize the git repository
   */
  async initialize(config: GitConfig): Promise<void> {
    this.config = config

    try {
      // Initialize file system (using IndexedDB via lightning-fs in browser)
      const LightningFS = (await import('@isomorphic-git/lightning-fs')).default
      this.fs = new LightningFS('git-fs')

      // Check if repo exists, if not initialize it
      try {
        await git.findRoot({ fs: this.fs, filepath: config.basePath })
      } catch {
        // Initialize new repo
        await git.init({
          fs: this.fs,
          dir: config.basePath,
          defaultBranch: config.branch || 'main',
        })

        // Configure git user
        if (config.username) {
          await git.setConfig({
            fs: this.fs,
            dir: config.basePath,
            path: 'user.name',
            value: config.username,
          })
        }

        if (config.email) {
          await git.setConfig({
            fs: this.fs,
            dir: config.basePath,
            path: 'user.email',
            value: config.email,
          })
        }

        // Add remote if provided
        if (config.remoteUrl) {
          await git.addRemote({
            fs: this.fs,
            dir: config.basePath,
            remote: 'origin',
            url: config.remoteUrl,
          })
        }
      }

      // Load all notes
      await this.loadAllNotes()
    } catch (error) {
      throw new StorageError(
        'Failed to initialize git storage',
        'INIT_FAILED',
        { error }
      )
    }
  }

  /**
   * Load all notes from the repository
   */
  private async loadAllNotes(): Promise<void> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      const files = await this.listFiles(this.config.basePath)
      
      for (const filePath of files) {
        if (filePath.endsWith('.md') && !filePath.includes(this.config.attachmentsPath)) {
          const content = await this.fs.promises.readFile(
            joinPaths(this.config.basePath, filePath),
            'utf8'
          )
          const note = markdownToNote(content, filePath)
          this.notes.set(note.id, note)
        }
      }
    } catch (error) {
      throw new StorageError(
        'Failed to load notes',
        'LOAD_FAILED',
        { error }
      )
    }
  }

  /**
   * Recursively list files in a directory
   */
  private async listFiles(dir: string, relativePath = ''): Promise<string[]> {
    const files: string[] = []
    
    try {
      const entries = await this.fs.promises.readdir(dir)
      
      for (const entry of entries) {
        if (entry === '.git') continue // Skip .git directory
        
        const fullPath = joinPaths(dir, entry)
        const relPath = relativePath ? joinPaths(relativePath, entry) : entry
        
        const stat = await this.fs.promises.stat(fullPath)
        
        if (stat.isDirectory()) {
          const subFiles = await this.listFiles(fullPath, relPath)
          files.push(...subFiles)
        } else {
          files.push(relPath)
        }
      }
    } catch (error) {
      // Directory might not exist yet
    }
    
    return files
  }

  async writeNote(note: Note): Promise<Note> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      // Validate file size
      const markdown = noteToMarkdown(note)
      const size = getContentSize(markdown)
      
      if (size > this.maxFileSize) {
        throw new FileTooLargeError(
          note.filePath,
          size,
          this.maxFileSize,
          { noteId: note.id }
        )
      }

      // Sanitize and validate file path
      const sanitizedPath = sanitizePath(note.filePath)
      if (!validatePath(sanitizedPath)) {
        throw new StorageError(
          'Invalid file path',
          'INVALID_PATH',
          { path: note.filePath }
        )
      }

      const fullPath = joinPaths(this.config.basePath, sanitizedPath)

      // Write file
      await this.fs.promises.writeFile(fullPath, markdown, 'utf8')

      // Stage file
      await git.add({
        fs: this.fs,
        dir: this.config.basePath,
        filepath: sanitizedPath,
      })

      // Auto-commit if enabled
      if (this.config.autoCommit) {
        const message = this.formatCommitMessage(note)
        
        await git.commit({
          fs: this.fs,
          dir: this.config.basePath,
          message,
          author: {
            name: this.config.username || 'Note App User',
            email: this.config.email || 'user@noteapp.local',
          },
        })

        // Auto-push if enabled
        if (this.config.autoPush && this.config.remoteUrl) {
          try {
            await this.push()
          } catch (error) {
            // Log push error but don't fail the write
            console.error('Failed to auto-push:', error)
          }
        }
      }

      // Update cache
      this.notes.set(note.id, note)

      return note
    } catch (error) {
      if (error instanceof FileTooLargeError || error instanceof StorageError) {
        throw error
      }
      throw new StorageError(
        'Failed to write note',
        'WRITE_FAILED',
        { noteId: note.id, error }
      )
    }
  }

  /**
   * Format commit message using template
   */
  private formatCommitMessage(note: Note): string {
    const template = this.config?.commitMessageTemplate || 'Update {noteTitle}'
    return template.replace('{noteTitle}', note.title)
  }

  async readNote(identifier: string): Promise<Note> {
    // Try to get from cache first
    let note = this.notes.get(identifier)
    
    if (note) {
      return note
    }

    // Try to find by file path
    note = Array.from(this.notes.values()).find(
      n => n.filePath === identifier
    )

    if (note) {
      return note
    }

    throw new NoteNotFoundError(identifier)
  }

  async deleteNote(identifier: string, deleteAttachments = true): Promise<void> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    const note = await this.readNote(identifier)

    try {
      const fullPath = joinPaths(this.config.basePath, note.filePath)
      
      // Delete file
      await this.fs.promises.unlink(fullPath)

      // Stage deletion
      await git.remove({
        fs: this.fs,
        dir: this.config.basePath,
        filepath: note.filePath,
      })

      // Auto-commit if enabled
      if (this.config.autoCommit) {
        await git.commit({
          fs: this.fs,
          dir: this.config.basePath,
          message: `Delete ${note.title}`,
          author: {
            name: this.config.username || 'Note App User',
            email: this.config.email || 'user@noteapp.local',
          },
        })
      }

      // Remove from cache
      this.notes.delete(note.id)

      // Delete attachments if requested
      if (deleteAttachments && note.attachments) {
        for (const attachment of note.attachments) {
          try {
            await this.deleteFile(attachment.filePath)
          } catch {
            // Ignore errors for individual attachments
          }
        }
      }
    } catch (error) {
      throw new StorageError(
        'Failed to delete note',
        'DELETE_FAILED',
        { noteId: identifier, error }
      )
    }
  }

  async listNotes(): Promise<NoteMetadata[]> {
    return Array.from(this.notes.values()).map(note => ({
      id: note.id,
      title: note.title,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
      filePath: note.filePath,
      ...(note.tags && note.tags.length > 0 ? { tags: note.tags } : {}),
    }))
  }

  async searchNotes(query: string, options?: SearchOptions): Promise<SearchResult[]> {
    const searchQuery = query.toLowerCase()
    const maxResults = options?.limit ?? 100

    const results: SearchResult[] = []

    for (const note of this.notes.values()) {
      const matchesTitle = note.title.toLowerCase().includes(searchQuery)
      const matchesContent = options?.searchContent !== false && 
        note.content.toLowerCase().includes(searchQuery)
      const matchesTags = options?.searchTags !== false &&
        note.tags?.some(tag => tag.toLowerCase().includes(searchQuery))

      if (matchesTitle || matchesContent || matchesTags) {
        let score = 0
        if (matchesTitle) score += 0.5
        if (matchesContent) score += 0.3
        if (matchesTags) score += 0.2

        const highlights: string[] = []
        if (matchesContent) {
          const index = note.content.toLowerCase().indexOf(searchQuery)
          if (index !== -1) {
            const start = Math.max(0, index - 30)
            const end = Math.min(note.content.length, index + searchQuery.length + 30)
            highlights.push('...' + note.content.slice(start, end) + '...')
          }
        }

        results.push({
          note: {
            id: note.id,
            title: note.title,
            createdAt: note.createdAt,
            updatedAt: note.updatedAt,
            filePath: note.filePath,
            ...(note.tags && note.tags.length > 0 ? { tags: note.tags } : {}),
          },
          score,
          highlights,
        })

        if (results.length >= maxResults) {
          break
        }
      }
    }

    results.sort((a, b) => b.score - a.score)
    return results
  }

  async renameNote(identifier: string, newTitle: string): Promise<Note> {
    const note = await this.readNote(identifier)
    
    const oldPath = note.filePath
    const newPath = sanitizePath(newTitle) + '.md'

    const updatedNote: Note = {
      ...note,
      title: newTitle,
      filePath: newPath,
      updatedAt: new Date(),
    }

    // Write with new path
    await this.writeNote(updatedNote)

    // Delete old file if path changed
    if (oldPath !== newPath && this.fs && this.config) {
      try {
        const fullOldPath = joinPaths(this.config.basePath, oldPath)
        await this.fs.promises.unlink(fullOldPath)
        
        await git.remove({
          fs: this.fs,
          dir: this.config.basePath,
          filepath: oldPath,
        })
      } catch {
        // Ignore if old file doesn't exist
      }
    }

    return updatedNote
  }

  async uploadFile(file: File, noteId: string): Promise<Attachment> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      const maxFileSize = 500 * 1024 * 1024
      if (file.size > maxFileSize) {
        throw new FileTooLargeError(
          file.name,
          file.size,
          maxFileSize
        )
      }

      const attachmentsDir = joinPaths(this.config.basePath, this.config.attachmentsPath)
      
      // Create attachments directory if needed
      try {
        await this.fs.promises.mkdir(attachmentsDir, { recursive: true })
      } catch {
        // Directory might already exist
      }

      const timestamp = Date.now()
      const sanitizedName = sanitizePath(file.name)
      const fileName = `${timestamp}-${sanitizedName}`
      const attachmentId = crypto.randomUUID()
      const relPath = joinPaths(this.config.attachmentsPath, fileName)
      const fullPath = joinPaths(this.config.basePath, relPath)

      // Read file as array buffer and write
      const arrayBuffer = await file.arrayBuffer()
      const buffer = new Uint8Array(arrayBuffer)
      await this.fs.promises.writeFile(fullPath, buffer)

      // Stage file
      await git.add({
        fs: this.fs,
        dir: this.config.basePath,
        filepath: relPath,
      })

      const attachment: Attachment = {
        id: attachmentId,
        fileName: file.name,
        filePath: relPath,
        fileSize: file.size,
        mimeType: file.type,
        uploadedAt: new Date(),
        noteId,
      }

      return attachment
    } catch (error) {
      if (error instanceof FileTooLargeError || error instanceof StorageError) {
        throw error
      }
      throw new StorageError(
        'Failed to upload file',
        'WRITE_FAILED',
        { error }
      )
    }
  }

  async readFile(filePath: string): Promise<Blob> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      const fullPath = joinPaths(this.config.basePath, filePath)
      const buffer = await this.fs.promises.readFile(fullPath)
      
      // Convert buffer to Blob
      return new Blob([buffer])
    } catch (error) {
      throw new FileNotFoundError(filePath, { error })
    }
  }

  async deleteFile(filePath: string): Promise<void> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      const fullPath = joinPaths(this.config.basePath, filePath)
      await this.fs.promises.unlink(fullPath)

      await git.remove({
        fs: this.fs,
        dir: this.config.basePath,
        filepath: filePath,
      })
    } catch (error) {
      throw new FileNotFoundError(filePath, { error })
    }
  }

  async getMetadata(): Promise<StorageMetadata> {
    const notes = await this.listNotes()
    
    let totalSize = 0
    for (const note of this.notes.values()) {
      totalSize += getContentSize(noteToMarkdown(note))
    }

    return {
      noteCount: notes.length,
      totalSize,
    }
  }

  watchChanges(callback: (changes: FileChange[]) => void): () => void {
    this.changeCallbacks.push(callback)
    
    return () => {
      const index = this.changeCallbacks.indexOf(callback)
      if (index > -1) {
        this.changeCallbacks.splice(index, 1)
      }
    }
  }

  /**
   * Sync with remote repository
   */
  async sync(): Promise<{
    status: 'success' | 'conflict' | 'error'
    pullCount: number
    pushCount: number
    conflicts: Array<{ filePath: string; localModified: Date; remoteModified: Date }>
    error?: string
  }> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    if (!this.config.remoteUrl) {
      throw new SyncError('No remote URL configured')
    }

    try {
      // Pull changes from remote
      const pullResult = await this.pull()
      
      // Push local changes
      const pushResult = await this.push()

      return {
        status: 'success',
        pullCount: pullResult.commits,
        pushCount: pushResult.commits,
        conflicts: [],
      }
    } catch (error) {
      if (error instanceof SyncError) {
        throw error
      }
      throw new SyncError('Failed to sync with remote', { error })
    }
  }

  /**
   * Pull changes from remote
   */
  private async pull(): Promise<{ commits: number }> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      const beforeCommits = await git.log({
        fs: this.fs,
        dir: this.config.basePath,
        depth: 1,
      })

      await git.pull({
        fs: this.fs,
        http,
        dir: this.config.basePath,
        ref: this.config.branch || 'main',
        singleBranch: true,
        author: {
          name: this.config.username || 'Note App User',
          email: this.config.email || 'user@noteapp.local',
        },
      })

      const afterCommits = await git.log({
        fs: this.fs,
        dir: this.config.basePath,
        depth: 100,
      })

      const newCommits = afterCommits.length - beforeCommits.length

      // Reload notes after pull
      await this.loadAllNotes()

      return { commits: newCommits }
    } catch (error) {
      throw new SyncError('Failed to pull from remote', { error })
    }
  }

  /**
   * Push changes to remote
   */
  private async push(): Promise<{ commits: number }> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      const commits = await git.log({
        fs: this.fs,
        dir: this.config.basePath,
        depth: 100,
      })

      await git.push({
        fs: this.fs,
        http,
        dir: this.config.basePath,
        ref: this.config.branch || 'main',
      })

      return { commits: commits.length }
    } catch (error) {
      throw new SyncError('Failed to push to remote', { error })
    }
  }

  /**
   * Check if there are uncommitted changes
   */
  async hasPendingChanges(): Promise<boolean> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      const status = await git.statusMatrix({
        fs: this.fs,
        dir: this.config.basePath,
      })

      // Check if any files have uncommitted changes
      return status.some(([_filepath, head, workdir, stage]) => {
        return head !== workdir || workdir !== stage
      })
    } catch (error) {
      throw new StorageError(
        'Failed to check pending changes',
        'STATUS_FAILED',
        { error }
      )
    }
  }

  /**
   * Get commit history for a note
   */
  async getCommitHistory(noteId: string): Promise<Array<{
    commit: string
    message: string
    author: string
    date: Date
  }>> {
    if (!this.fs || !this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    const note = await this.readNote(noteId)

    try {
      const commits = await git.log({
        fs: this.fs,
        dir: this.config.basePath,
        filepath: note.filePath,
      })

      return commits.map((commit: any) => ({
        commit: commit.oid,
        message: commit.commit.message,
        author: commit.commit.author.name,
        date: new Date(commit.commit.author.timestamp * 1000),
      }))
    } catch (error) {
      throw new StorageError(
        'Failed to get commit history',
        'LOG_FAILED',
        { noteId, error }
      )
    }
  }

  dispose(): void {
    this.changeCallbacks = []
  }
}

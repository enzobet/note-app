import type { StorageAdapter, LocalConfig, SearchOptions, SearchResult, StorageMetadata, FileChange } from './StorageAdapter'
import type { Note, NoteMetadata, Attachment } from '@/models'
import { StorageType } from '@/models/StorageBackend'
import { NoteNotFoundError, StorageError, FileTooLargeError, FileNotFoundError } from './StorageErrors'
import { noteToMarkdown, markdownToNote, getContentSize } from '@/utils/fileUtils'
import { sanitizePath, validatePath } from '@/utils/pathUtils'

/**
 * LocalStorageAdapter using File System Access API for local file storage
 * 
 * This adapter allows users to store notes in a local directory on their filesystem.
 * It uses the browser's File System Access API to read/write files.
 */
export class LocalStorageAdapter implements StorageAdapter {
  readonly id = 'local-storage'
  readonly displayName = 'Local Filesystem'
  readonly type: StorageType = StorageType.Local
  readonly supportsSync = false

  private config: LocalConfig | null = null
  private directoryHandle: FileSystemDirectoryHandle | null = null
  private fileHandles: Map<string, FileSystemFileHandle> = new Map()
  private changeWatcher: number | null = null
  private notes: Map<string, Note> = new Map()
  private changeCallbacks: Array<(changes: FileChange[]) => void> = []
  private readonly maxFileSize = 10 * 1024 * 1024 // 10MB default

  async isAvailable(): Promise<boolean> {
    // Check if File System Access API is available
    return 'showDirectoryPicker' in window
  }

  /**
   * Initialize the storage adapter by requesting directory access
   */
  async initialize(config: LocalConfig): Promise<void> {
    this.config = config

    try {
      // Request directory access using File System Access API
      // @ts-expect-error - File System Access API not fully typed
      this.directoryHandle = await window.showDirectoryPicker({
        mode: 'readwrite',
        startIn: 'documents',
      })

      // Load all notes into memory
      await this.loadAllNotes()

      // Start watching for changes
      this.startWatching()
    } catch (error) {
      throw new StorageError(
        'Failed to initialize local storage',
        'INIT_FAILED',
        { error }
      )
    }
  }

  /**
   * Load all notes from the directory into memory
   */
  private async loadAllNotes(): Promise<void> {
    if (!this.directoryHandle) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      // @ts-expect-error - File System Access API iteration
      for await (const entry of this.directoryHandle.values()) {
        if (entry.kind === 'file' && entry.name.endsWith('.md')) {
          const fileHandle = entry as FileSystemFileHandle
          const file = await fileHandle.getFile()
          const content = await file.text()
          
          const note = markdownToNote(content, entry.name)
          this.notes.set(note.id, note)
          this.fileHandles.set(note.id, fileHandle)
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

  async writeNote(note: Note): Promise<Note> {
    if (!this.directoryHandle) {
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

      // Get or create file handle
      let fileHandle = this.fileHandles.get(note.id)
      
      if (!fileHandle) {
        fileHandle = await this.directoryHandle.getFileHandle(sanitizedPath, {
          create: true,
        })
        this.fileHandles.set(note.id, fileHandle)
      }

      // Write to file
      const writable = await fileHandle.createWritable()
      await writable.write(markdown)
      await writable.close()

      // Update in-memory cache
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
    if (!this.directoryHandle) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    const note = await this.readNote(identifier)

    try {
      // Delete the file
      await this.directoryHandle.removeEntry(note.filePath)

      // Remove from caches
      this.notes.delete(note.id)
      this.fileHandles.delete(note.id)

      // Delete attachments if requested
      if (deleteAttachments && note.attachments) {
        for (const attachment of note.attachments) {
          try {
            await this.directoryHandle.removeEntry(attachment.filePath)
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
      // Search in title and content
      const matchesTitle = note.title.toLowerCase().includes(searchQuery)
      const matchesContent = note.content.toLowerCase().includes(searchQuery)
      const matchesTags = note.tags?.some(tag => 
        tag.toLowerCase().includes(searchQuery)
      )

      if (matchesTitle || matchesContent || matchesTags) {
        // Calculate simple relevance score
        let score = 0
        if (matchesTitle) score += 0.5
        if (matchesContent) score += 0.3
        if (matchesTags) score += 0.2

        // Extract highlights (simple substring matching)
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

    // Sort by relevance score
    results.sort((a, b) => b.score - a.score)

    return results
  }

  async renameNote(identifier: string, newTitle: string): Promise<Note> {
    const note = await this.readNote(identifier)
    
    // Update title and file path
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
    if (oldPath !== newPath && this.directoryHandle) {
      try {
        await this.directoryHandle.removeEntry(oldPath)
      } catch {
        // Ignore if old file doesn't exist
      }
    }

    return updatedNote
  }

  async uploadFile(file: File, noteId: string): Promise<Attachment> {
    if (!this.directoryHandle) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      // Check file size (max 500MB per spec)
      const maxFileSize = 500 * 1024 * 1024
      if (file.size > maxFileSize) {
        throw new FileTooLargeError(
          file.name,
          file.size,
          maxFileSize
        )
      }

      // Create attachments directory if needed
      let attachmentsDir: FileSystemDirectoryHandle
      try {
        attachmentsDir = await this.directoryHandle.getDirectoryHandle(
          this.config.attachmentsPath,
          { create: true }
        )
      } catch {
        throw new StorageError(
          'Failed to create attachments directory',
          'WRITE_FAILED'
        )
      }

      // Generate unique filename
      const timestamp = Date.now()
      const sanitizedName = sanitizePath(file.name)
      const fileName = `${timestamp}-${sanitizedName}`
      const attachmentId = crypto.randomUUID()

      // Write file
      const fileHandle = await attachmentsDir.getFileHandle(fileName, {
        create: true,
      })
      const writable = await fileHandle.createWritable()
      await writable.write(file)
      await writable.close()

      const attachment: Attachment = {
        id: attachmentId,
        fileName: file.name,
        filePath: `${this.config.attachmentsPath}/${fileName}`,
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
    if (!this.directoryHandle) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      // Parse file path
      const parts = filePath.split('/')
      let currentDir = this.directoryHandle

      // Navigate to file's directory
      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i]
        if (!part) continue
        currentDir = await currentDir.getDirectoryHandle(part)
      }

      // Get file
      const fileName = parts[parts.length - 1]
      if (!fileName) {
        throw new FileNotFoundError(filePath)
      }
      const fileHandle = await currentDir.getFileHandle(fileName)
      const file = await fileHandle.getFile()

      return file
    } catch (error) {
      throw new FileNotFoundError(filePath, { error })
    }
  }

  async deleteFile(filePath: string): Promise<void> {
    if (!this.directoryHandle) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      // Parse file path
      const parts = filePath.split('/')
      let currentDir = this.directoryHandle

      // Navigate to file's directory
      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i]
        if (!part) continue
        currentDir = await currentDir.getDirectoryHandle(part)
      }

      // Delete file
      const fileName = parts[parts.length - 1]
      if (!fileName) {
        throw new FileNotFoundError(filePath)
      }
      await currentDir.removeEntry(fileName)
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

  async getStorageInfo() {
    const notes = await this.listNotes()
    
    let totalSize = 0
    for (const note of this.notes.values()) {
      totalSize += getContentSize(noteToMarkdown(note))
    }

    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    return {
      type: 'local' as const,
      basePath: this.config.basePath,
      totalNotes: notes.length,
      totalSize,
      lastSync: new Date(),
    }
  }

  /**
   * Start watching for external file changes
   */
  private startWatching(): void {
    // Poll for changes every 5 seconds
    this.changeWatcher = window.setInterval(() => {
      void this.checkForChanges()
    }, 5000)
  }

  /**
   * Check for external file changes and reload if needed
   */
  private async checkForChanges(): Promise<void> {
    if (!this.directoryHandle) return

    try {
      // @ts-expect-error - File System Access API
      for await (const entry of this.directoryHandle.values()) {
        if (entry.kind === 'file' && entry.name.endsWith('.md')) {
          const fileHandle = entry as FileSystemFileHandle
          const file = await fileHandle.getFile()
          
          // Check if file was modified
          const note = Array.from(this.notes.values()).find(
            n => n.filePath === entry.name
          )

          if (note && file.lastModified > note.updatedAt.getTime()) {
            // File was modified externally, reload it
            const content = await file.text()
            const updatedNote = markdownToNote(content, entry.name)
            this.notes.set(updatedNote.id, updatedNote)
          }
        }
      }
    } catch (error) {
      console.error('Failed to check for changes:', error)
    }
  }

  /**
   * Stop watching for changes
   */
  dispose(): void {
    if (this.changeWatcher !== null) {
      clearInterval(this.changeWatcher)
      this.changeWatcher = null
    }
  }
}

import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from 'react'
import type { Note, NoteMetadata } from '@/models'
import type { StorageAdapter } from '@/services/storage/StorageAdapter'
import { sanitizeFilename } from '@/utils/validation'
import { NoteTitleResolver } from '@/services/linking/NoteTitleResolver'
import { BacklinkService } from '@/services/linking/BacklinkService'
import { LinkUpdater } from '@/services/linking/LinkUpdater'

/**
 * Notes context value
 */
interface NotesContextValue {
  notes: NoteMetadata[]
  currentNote: Note | null
  isLoading: boolean
  error: Error | null
  storageAdapter: StorageAdapter | null

  // Note operations
  loadNotes: () => Promise<void>
  loadNote: (identifier: string) => Promise<void>
  createNote: (title: string, content?: string) => Promise<Note>
  updateNote: (note: Note) => Promise<void>
  deleteNote: (identifier: string, deleteAttachments?: boolean) => Promise<void>
  renameNote: (identifier: string, newTitle: string) => Promise<void>
  searchNotes: (query: string) => Promise<NoteMetadata[]>

  // Wiki link operations
  navigateToWikiLink: (target: string) => Promise<void>
  checkLinkExists: (target: string) => boolean
  getBacklinks: (noteId: string) => NoteMetadata[]

  // State management
  setCurrentNote: (note: Note | null) => void
  setStorageAdapter: (adapter: StorageAdapter | null) => void
  clearError: () => void
}

/**
 * Notes context
 */
const NotesContext = createContext<NotesContextValue | undefined>(undefined)

/**
 * Notes provider component
 */
export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<NoteMetadata[]>([])
  const [currentNote, setCurrentNote] = useState<Note | null>(null)
  const [storageAdapter, setStorageAdapter] = useState<StorageAdapter | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  
  // Full notes cache for backlink computation
  // Maps note ID to full Note object with content
  const [fullNotesCache, setFullNotesCache] = useState<Map<string, Note>>(new Map())

  // Create linking services with memoization
  const titleResolver = useMemo(() => new NoteTitleResolver(notes), [notes])
  
  // BacklinkService with full notes cache
  const backlinkService = useMemo(() => {
    const fullNotes = Array.from(fullNotesCache.values())
    return fullNotes.length > 0 ? new BacklinkService(fullNotes) : null
  }, [fullNotesCache])
  
  // LinkUpdater service for auto-updating links on rename
  const linkUpdater = useMemo(() => {
    const fullNotes = Array.from(fullNotesCache.values())
    return fullNotes.length > 0 ? new LinkUpdater(fullNotes) : null
  }, [fullNotesCache])

  const loadNotes = useCallback(async () => {
    if (!storageAdapter) {
      setError(new Error('No storage adapter configured'))
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const loadedNotes = await storageAdapter.listNotes()
      setNotes(loadedNotes)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load notes'))
    } finally {
      setIsLoading(false)
    }
  }, [storageAdapter])

  const loadNote = useCallback(
    async (identifier: string) => {
      if (!storageAdapter) {
        setError(new Error('No storage adapter configured'))
        return
      }

      setIsLoading(true)
      setError(null)

      try {
        const note = await storageAdapter.readNote(identifier)
        setCurrentNote(note)
        
        // Add to full notes cache for backlink computation
        setFullNotesCache(prev => {
          const next = new Map(prev)
          next.set(note.id, note)
          return next
        })
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load note'))
      } finally {
        setIsLoading(false)
      }
    },
    [storageAdapter]
  )

  const createNote = useCallback(
    async (title: string, content = ''): Promise<Note> => {
      if (!storageAdapter) {
        const err = new Error('No storage adapter configured')
        setError(err)
        throw err
      }

      setIsLoading(true)
      setError(null)

      try {
        const now = new Date()
        const noteId = crypto.randomUUID()
        const filePath = `${sanitizeFilename(title)}.md`
        
        // Generate frontmatter
        const frontmatter = `---
id: ${noteId}
title: ${title}
created: ${now.toISOString()}
updated: ${now.toISOString()}
tags: []
---

`
        
        const newNote: Note = {
          id: noteId,
          title,
          content: frontmatter + content,
          createdAt: now,
          updatedAt: now,
          filePath,
          tags: [],
          attachments: [],
          links: [],
        }

        const savedNote = await storageAdapter.writeNote(newNote)
        setCurrentNote(savedNote)
        
        // Add to full notes cache
        setFullNotesCache(prev => {
          const next = new Map(prev)
          next.set(savedNote.id, savedNote)
          return next
        })
        
        await loadNotes() // Refresh list
        return savedNote
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to create note')
        setError(error)
        throw error
      } finally {
        setIsLoading(false)
      }
    },
    [storageAdapter, loadNotes]
  )

  const updateNote = useCallback(
    async (note: Note) => {
      if (!storageAdapter) {
        setError(new Error('No storage adapter configured'))
        return
      }

      setIsLoading(true)
      setError(null)

      try {
        const updatedNote = await storageAdapter.writeNote({
          ...note,
          updatedAt: new Date(),
        })
        setCurrentNote(updatedNote)
        
        // Update full notes cache
        setFullNotesCache(prev => {
          const next = new Map(prev)
          next.set(updatedNote.id, updatedNote)
          return next
        })
        
        await loadNotes() // Refresh list
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update note'))
      } finally {
        setIsLoading(false)
      }
    },
    [storageAdapter, loadNotes]
  )

  const deleteNote = useCallback(
    async (identifier: string, deleteAttachments = true) => {
      if (!storageAdapter) {
        setError(new Error('No storage adapter configured'))
        return
      }

      setIsLoading(true)
      setError(null)

      try {
        await storageAdapter.deleteNote(identifier, deleteAttachments)
        if (currentNote?.id === identifier || currentNote?.filePath === identifier) {
          setCurrentNote(null)
        }
        
        // Remove from full notes cache
        setFullNotesCache(prev => {
          const next = new Map(prev)
          // Try to find and remove by ID or filePath
          const noteToDelete = Array.from(prev.values()).find(
            n => n.id === identifier || n.filePath === identifier
          )
          if (noteToDelete) {
            next.delete(noteToDelete.id)
          }
          return next
        })
        
        await loadNotes() // Refresh list
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to delete note'))
      } finally {
        setIsLoading(false)
      }
    },
    [storageAdapter, currentNote, loadNotes]
  )

  const renameNote = useCallback(
    async (identifier: string, newTitle: string) => {
      if (!storageAdapter) {
        setError(new Error('No storage adapter configured'))
        return
      }

      setIsLoading(true)
      setError(null)

      try {
        const renamedNote = await storageAdapter.renameNote(identifier, newTitle)
        setCurrentNote(renamedNote)
        
        // Update links in other notes if LinkUpdater is available
        if (linkUpdater) {
          try {
            const updatedNotes = await linkUpdater.updateLinksOnRename(
              renamedNote.id,
              newTitle
            )
            
            // Update all affected notes in storage
            for (const note of updatedNotes) {
              await storageAdapter.writeNote(note)
              // Update cache for affected notes
              setFullNotesCache(prev => {
                const next = new Map(prev)
                next.set(note.id, note)
                return next
              })
            }
          } catch (linkErr) {
            // Log error but don't fail the rename
            console.error('Failed to update links:', linkErr)
          }
        }
        
        // Update full notes cache with renamed note
        setFullNotesCache(prev => {
          const next = new Map(prev)
          // Remove old entry and add new one
          const oldNote = Array.from(prev.values()).find(
            n => n.id === identifier || n.filePath === identifier
          )
          if (oldNote) {
            next.delete(oldNote.id)
          }
          next.set(renamedNote.id, renamedNote)
          return next
        })
        
        await loadNotes() // Refresh list
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to rename note'))
      } finally {
        setIsLoading(false)
      }
    },
    [storageAdapter, loadNotes, linkUpdater] // linkUpdater for auto-update
  )

  const searchNotes = useCallback(
    async (query: string): Promise<NoteMetadata[]> => {
      if (!storageAdapter) {
        setError(new Error('No storage adapter configured'))
        return []
      }

      try {
        const results = await storageAdapter.searchNotes(query)
        return results.map((result: { note: NoteMetadata }) => result.note)
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Search failed'))
        return []
      }
    },
    [storageAdapter]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  /**
   * Navigate to a wiki link target
   * Resolves the target note title and loads it
   */
  const navigateToWikiLink = useCallback(
    async (target: string) => {
      const resolvedNote = titleResolver.resolveLink(target)
      
      if (resolvedNote) {
        await loadNote(resolvedNote.id)
      } else {
        // Note doesn't exist - could prompt to create it
        setError(new Error(`Note "${target}" not found`))
      }
    },
    [titleResolver, loadNote]
  )

  /**
   * Check if a wiki link target exists
   */
  const checkLinkExists = useCallback(
    (target: string): boolean => {
      const resolvedNote = titleResolver.resolveLink(target)
      return resolvedNote !== null
    },
    [titleResolver]
  )

  /**
   * Get backlinks for a note
   * Returns metadata of notes that link to the specified note
   */
  const getBacklinks = useCallback(
    (noteId: string): NoteMetadata[] => {
      if (!backlinkService) {
        // No backlink service available yet - need full notes in cache
        return []
      }
      
      return backlinkService.getBacklinks(noteId)
    },
    [backlinkService]
  )

  const value: NotesContextValue = {
    notes,
    currentNote,
    isLoading,
    error,
    storageAdapter,
    loadNotes,
    loadNote,
    createNote,
    updateNote,
    deleteNote,
    renameNote,
    searchNotes,
    navigateToWikiLink,
    checkLinkExists,
    getBacklinks,
    setCurrentNote,
    setStorageAdapter,
    clearError,
  }

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
}

/**
 * Hook to access notes context
 * @throws Error if used outside NotesProvider
 */
export function useNotes(): NotesContextValue {
  const context = useContext(NotesContext)
  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider')
  }
  return context
}

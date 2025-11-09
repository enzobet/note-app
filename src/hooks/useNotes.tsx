import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { Note, NoteMetadata } from '@/models'
import type { StorageAdapter, SearchResult } from '@/services/storage/StorageAdapter'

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
        const newNote: Note = {
          id: crypto.randomUUID(),
          title,
          content,
          createdAt: new Date(),
          updatedAt: new Date(),
          filePath: `${sanitizeFilename(title)}.md`,
          tags: [],
          attachments: [],
          links: [],
        }

        const savedNote = await storageAdapter.writeNote(newNote)
        setCurrentNote(savedNote)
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
        await loadNotes() // Refresh list
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to rename note'))
      } finally {
        setIsLoading(false)
      }
    },
    [storageAdapter, loadNotes]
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

/**
 * Sanitize filename by removing invalid characters
 */
function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[<>:"/\\|?*]/g, '-') // Replace invalid chars with dash
    .replace(/\s+/g, '-') // Replace spaces with dash
    .replace(/-+/g, '-') // Collapse multiple dashes
    .replace(/^-|-$/g, '') // Remove leading/trailing dashes
    .toLowerCase()
}

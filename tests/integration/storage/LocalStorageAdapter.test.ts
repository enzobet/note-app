import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { LocalStorageAdapter } from '@/services/storage/LocalStorageAdapter'
import type { Note } from '@/models'

/**
 * Contract tests for LocalStorageAdapter
 * These tests verify the storage adapter implements the required interface
 */
describe('LocalStorageAdapter Contract Tests', () => {
  let adapter: LocalStorageAdapter

  beforeEach(() => {
    // Initialize adapter before each test
    adapter = new LocalStorageAdapter({ directory: '/test-notes' })
  })

  afterEach(() => {
    // Cleanup after each test
    // In real implementation, clean up test files
  })

  describe('writeNote', () => {
    it('should write a note and return the saved note', async () => {
      const note: Note = {
        id: 'test-123',
        title: 'Test Note',
        content: 'Test content',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'test-note.md',
        tags: ['test'],
        attachments: [],
        links: [],
      }

      const savedNote = await adapter.writeNote(note)
      expect(savedNote).toBeDefined()
      expect(savedNote.id).toBe(note.id)
      expect(savedNote.title).toBe(note.title)
    })

    it('should update existing note when writing with same id', async () => {
      const note: Note = {
        id: 'test-123',
        title: 'Test Note',
        content: 'Original content',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'test-note.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note)

      const updatedNote = {
        ...note,
        content: 'Updated content',
        updatedAt: new Date(),
      }

      const result = await adapter.writeNote(updatedNote)
      expect(result.content).toBe('Updated content')
    })
  })

  describe('readNote', () => {
    it('should read a note by id', async () => {
      const note: Note = {
        id: 'test-456',
        title: 'Read Test',
        content: 'Content to read',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'read-test.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note)
      const readNote = await adapter.readNote('test-456')

      expect(readNote).toBeDefined()
      expect(readNote.id).toBe('test-456')
      expect(readNote.title).toBe('Read Test')
    })

    it('should throw NoteNotFoundError for non-existent note', async () => {
      await expect(adapter.readNote('non-existent')).rejects.toThrow()
    })
  })

  describe('listNotes', () => {
    it('should list all notes', async () => {
      const note1: Note = {
        id: 'list-1',
        title: 'Note 1',
        content: 'Content 1',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'note-1.md',
        tags: [],
        attachments: [],
        links: [],
      }

      const note2: Note = {
        id: 'list-2',
        title: 'Note 2',
        content: 'Content 2',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'note-2.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note1)
      await adapter.writeNote(note2)

      const notes = await adapter.listNotes()
      expect(notes.length).toBeGreaterThanOrEqual(2)
    })
  })

  describe('deleteNote', () => {
    it('should delete a note by id', async () => {
      const note: Note = {
        id: 'delete-test',
        title: 'Delete Me',
        content: 'To be deleted',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'delete-me.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note)
      await adapter.deleteNote('delete-test')

      await expect(adapter.readNote('delete-test')).rejects.toThrow()
    })
  })

  describe('searchNotes', () => {
    it('should search notes by query', async () => {
      const note: Note = {
        id: 'search-test',
        title: 'Searchable Note',
        content: 'This contains searchable content',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'searchable.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note)
      const results = await adapter.searchNotes('searchable')

      expect(results.length).toBeGreaterThan(0)
      expect(results[0].title).toBe('Searchable Note')
    })
  })
})

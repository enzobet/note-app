import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { GoogleDriveStorageAdapter } from '@/services/storage/GoogleDriveStorageAdapter'
import type { Note } from '@/models'

/**
 * Contract tests for GoogleDriveStorageAdapter
 * These tests verify the storage adapter implements the required interface
 */
describe('GoogleDriveStorageAdapter Contract Tests', () => {
  let adapter: GoogleDriveStorageAdapter

  beforeEach(() => {
    // Initialize adapter with mock credentials
    adapter = new GoogleDriveStorageAdapter({
      clientId: 'test-client-id',
      clientSecret: 'test-secret',
      folderId: 'test-folder',
    })
  })

  afterEach(() => {
    // Cleanup
    vi.clearAllMocks()
  })

  describe('writeNote', () => {
    it('should write note to Google Drive', async () => {
      const note: Note = {
        id: 'drive-test-123',
        title: 'Drive Test Note',
        content: 'Test content for Drive',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'drive-test.md',
        tags: ['drive'],
        attachments: [],
        links: [],
      }

      const savedNote = await adapter.writeNote(note)
      expect(savedNote).toBeDefined()
      expect(savedNote.id).toBe(note.id)
    })

    it('should queue changes when offline', async () => {
      // Simulate offline mode
      adapter.setOfflineMode(true)

      const note: Note = {
        id: 'offline-test',
        title: 'Offline Note',
        content: 'Created offline',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'offline.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note)
      
      const queue = adapter.getOfflineQueue()
      expect(queue.length).toBeGreaterThan(0)
    })
  })

  describe('readNote', () => {
    it('should read note from Google Drive', async () => {
      const note: Note = {
        id: 'drive-read-123',
        title: 'Drive Read Test',
        content: 'Content from Drive',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'drive-read.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note)
      const readNote = await adapter.readNote('drive-read-123')

      expect(readNote).toBeDefined()
      expect(readNote.title).toBe('Drive Read Test')
    })
  })

  describe('authenticate', () => {
    it('should handle OAuth2 authentication', async () => {
      await expect(adapter.authenticate()).resolves.not.toThrow()
    })

    it('should refresh expired tokens', async () => {
      // Simulate expired token
      adapter.setTokenExpired(true)
      
      await expect(adapter.refreshToken()).resolves.not.toThrow()
    })
  })

  describe('sync', () => {
    it('should sync offline queue when back online', async () => {
      adapter.setOfflineMode(true)

      // Create note offline
      const note: Note = {
        id: 'sync-test',
        title: 'Sync Test',
        content: 'To be synced',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'sync-test.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note)

      // Go back online and sync
      adapter.setOfflineMode(false)
      await adapter.syncOfflineQueue()

      const queue = adapter.getOfflineQueue()
      expect(queue.length).toBe(0)
    })
  })
})

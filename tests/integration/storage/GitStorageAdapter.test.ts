import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { GitStorageAdapter } from '@/services/storage/GitStorageAdapter'
import type { Note } from '@/models'

/**
 * Contract tests for GitStorageAdapter
 * These tests verify the storage adapter implements the required interface
 */
describe('GitStorageAdapter Contract Tests', () => {
  let adapter: GitStorageAdapter

  beforeEach(() => {
    // Initialize adapter with test repository
    adapter = new GitStorageAdapter({
      repoPath: '/test-repo',
      autoCommit: true,
      commitMessage: 'Test commit',
    })
  })

  afterEach(() => {
    // Cleanup test repository
  })

  describe('writeNote', () => {
    it('should write note and auto-commit to git', async () => {
      const note: Note = {
        id: 'git-test-123',
        title: 'Git Test Note',
        content: 'Test content for git',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'git-test.md',
        tags: ['git'],
        attachments: [],
        links: [],
      }

      const savedNote = await adapter.writeNote(note)
      expect(savedNote).toBeDefined()
      expect(savedNote.id).toBe(note.id)
    })
  })

  describe('readNote', () => {
    it('should read note from git repository', async () => {
      const note: Note = {
        id: 'git-read-123',
        title: 'Git Read Test',
        content: 'Content from git',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'git-read.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note)
      const readNote = await adapter.readNote('git-read-123')

      expect(readNote).toBeDefined()
      expect(readNote.title).toBe('Git Read Test')
    })
  })

  describe('getCommitHistory', () => {
    it('should return commit history for a note', async () => {
      const note: Note = {
        id: 'history-test',
        title: 'History Test',
        content: 'Initial content',
        createdAt: new Date(),
        updatedAt: new Date(),
        filePath: 'history.md',
        tags: [],
        attachments: [],
        links: [],
      }

      await adapter.writeNote(note)
      
      // Update note to create another commit
      await adapter.writeNote({
        ...note,
        content: 'Updated content',
        updatedAt: new Date(),
      })

      const history = await adapter.getCommitHistory('history-test')
      expect(history.length).toBeGreaterThan(0)
    })
  })

  describe('sync', () => {
    it('should sync with remote repository', async () => {
      await expect(adapter.sync()).resolves.not.toThrow()
    })
  })
})

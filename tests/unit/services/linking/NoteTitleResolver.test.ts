import { describe, it, expect, beforeEach } from 'vitest'
import { NoteTitleResolver } from '@/services/linking/NoteTitleResolver'
import type { NoteMetadata } from '@/models'

describe('NoteTitleResolver', () => {
  let resolver: NoteTitleResolver
  let notes: NoteMetadata[]

  beforeEach(() => {
    notes = [
      {
        id: '1',
        title: 'Getting Started',
        filePath: 'getting-started.md',
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-01'),
      },
      {
        id: '2',
        title: 'Advanced Topics',
        filePath: 'advanced-topics.md',
        createdAt: new Date('2025-01-02'),
        updatedAt: new Date('2025-01-02'),
      },
      {
        id: '3',
        title: 'API Reference',
        filePath: 'api-reference.md',
        createdAt: new Date('2025-01-03'),
        updatedAt: new Date('2025-01-03'),
      },
    ]
    resolver = new NoteTitleResolver(notes)
  })

  describe('resolveLink', () => {
    it('should resolve exact title match', () => {
      const result = resolver.resolveLink('Getting Started')
      
      expect(result).toBeDefined()
      expect(result?.id).toBe('1')
      expect(result?.title).toBe('Getting Started')
    })

    it('should resolve case-insensitive match', () => {
      const result = resolver.resolveLink('getting started')
      
      expect(result).toBeDefined()
      expect(result?.id).toBe('1')
    })

    it('should resolve partial match', () => {
      const result = resolver.resolveLink('Advanced')
      
      expect(result).toBeDefined()
      expect(result?.id).toBe('2')
    })

    it('should return null for no match', () => {
      const result = resolver.resolveLink('Nonexistent Note')
      
      expect(result).toBeNull()
    })

    it('should prefer exact matches over partial', () => {
      const result = resolver.resolveLink('API Reference')
      
      expect(result).toBeDefined()
      expect(result?.id).toBe('3')
    })

    it('should handle empty link target', () => {
      const result = resolver.resolveLink('')
      
      expect(result).toBeNull()
    })

    it('should handle special characters in link target', () => {
      notes.push({
        id: '4',
        title: 'Note (v2)',
        filePath: 'note-v2.md',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      resolver = new NoteTitleResolver(notes)
      
      const result = resolver.resolveLink('Note (v2)')
      
      expect(result).toBeDefined()
      expect(result?.id).toBe('4')
    })
  })

  describe('fuzzy matching', () => {
    it('should match with minor typos', () => {
      const result = resolver.resolveLink('Geting Started')
      
      // Should find close match
      expect(result).toBeDefined()
      expect(result?.id).toBe('1')
    })

    it('should match with different word order', () => {
      const result = resolver.resolveLink('Topics Advanced')
      
      // Should find close match
      expect(result).toBeDefined()
      expect(result?.id).toBe('2')
    })

    it('should not match completely different titles', () => {
      const result = resolver.resolveLink('Something Completely Different')
      
      expect(result).toBeNull()
    })
  })

  describe('getAllMatches', () => {
    it('should return all matching notes', () => {
      notes.push({
        id: '4',
        title: 'Getting Started with React',
        filePath: 'react-start.md',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      resolver = new NoteTitleResolver(notes)
      
      const matches = resolver.getAllMatches('Getting')
      
      expect(matches.length).toBeGreaterThanOrEqual(2)
      expect(matches.some(n => n.id === '1')).toBe(true)
      expect(matches.some(n => n.id === '4')).toBe(true)
    })

    it('should return empty array for no matches', () => {
      const matches = resolver.getAllMatches('Nonexistent')
      
      expect(matches).toEqual([])
    })

    it('should sort matches by relevance', () => {
      notes.push({
        id: '4',
        title: 'Getting Started Guide',
        filePath: 'guide.md',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      resolver = new NoteTitleResolver(notes)
      
      const matches = resolver.getAllMatches('Getting Started')
      
      // Exact match should be first
      expect(matches[0]?.id).toBe('1')
    })
  })

  describe('updateNotes', () => {
    it('should update internal note list', () => {
      const newNotes: NoteMetadata[] = [
        {
          id: '5',
          title: 'New Note',
          filePath: 'new-note.md',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]
      
      resolver.updateNotes(newNotes)
      const result = resolver.resolveLink('New Note')
      
      expect(result).toBeDefined()
      expect(result?.id).toBe('5')
    })

    it('should clear old notes when updating', () => {
      const newNotes: NoteMetadata[] = [
        {
          id: '5',
          title: 'Only Note',
          filePath: 'only.md',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]
      
      resolver.updateNotes(newNotes)
      const oldResult = resolver.resolveLink('Getting Started')
      const newResult = resolver.resolveLink('Only Note')
      
      expect(oldResult).toBeNull()
      expect(newResult).toBeDefined()
    })
  })
})

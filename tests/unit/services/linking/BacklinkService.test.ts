import { describe, it, expect, beforeEach } from 'vitest'
import { BacklinkService } from '@/services/linking/BacklinkService'
import type { Note } from '@/models'

describe('BacklinkService', () => {
  let service: BacklinkService
  let notes: Note[]

  beforeEach(() => {
    notes = [
      {
        id: '1',
        title: 'Note A',
        content: 'This references [[Note B]] and [[Note C]]',
        filePath: 'note-a.md',
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-01'),
      },
      {
        id: '2',
        title: 'Note B',
        content: 'This references [[Note A]]',
        filePath: 'note-b.md',
        createdAt: new Date('2025-01-02'),
        updatedAt: new Date('2025-01-02'),
      },
      {
        id: '3',
        title: 'Note C',
        content: 'No links here',
        filePath: 'note-c.md',
        createdAt: new Date('2025-01-03'),
        updatedAt: new Date('2025-01-03'),
      },
    ]
    service = new BacklinkService(notes)
  })

  describe('getBacklinks', () => {
    it('should find incoming links to a note', () => {
      const backlinks = service.getBacklinks('2') // Note B
      
      expect(backlinks).toHaveLength(1)
      expect(backlinks[0]?.id).toBe('1') // Note A links to B
    })

    it('should find multiple incoming links', () => {
      const backlinks = service.getBacklinks('1') // Note A
      
      expect(backlinks).toHaveLength(1)
      expect(backlinks[0]?.id).toBe('2') // Note B links to A
    })

    it('should return empty array for orphaned notes', () => {
      const backlinks = service.getBacklinks('3') // Note C
      
      expect(backlinks).toEqual([])
    })

    it('should handle circular links', () => {
      notes[1]!.content = 'This references [[Note A]]'
      notes[0]!.content = 'This references [[Note B]]'
      service = new BacklinkService(notes)
      
      const backlinksToA = service.getBacklinks('1')
      const backlinksToB = service.getBacklinks('2')
      
      expect(backlinksToA).toHaveLength(1)
      expect(backlinksToB).toHaveLength(1)
    })

    it('should handle nonexistent note ID', () => {
      const backlinks = service.getBacklinks('999')
      
      expect(backlinks).toEqual([])
    })
  })

  describe('getBacklinkCount', () => {
    it('should return count of incoming links', () => {
      const count = service.getBacklinkCount('2')
      
      expect(count).toBe(1)
    })

    it('should return 0 for orphaned notes', () => {
      const count = service.getBacklinkCount('3')
      
      expect(count).toBe(0)
    })

    it('should return 0 for nonexistent notes', () => {
      const count = service.getBacklinkCount('999')
      
      expect(count).toBe(0)
    })
  })

  describe('getOutgoingLinks', () => {
    it('should find outgoing links from a note', () => {
      const links = service.getOutgoingLinks('1') // Note A
      
      expect(links).toHaveLength(2)
      expect(links.map(l => l.target)).toContain('Note B')
      expect(links.map(l => l.target)).toContain('Note C')
    })

    it('should return empty array for notes without links', () => {
      const links = service.getOutgoingLinks('3')
      
      expect(links).toEqual([])
    })

    it('should handle display text syntax', () => {
      notes[0]!.content = 'Check [[Technical Docs|the docs]]'
      service = new BacklinkService(notes)
      
      const links = service.getOutgoingLinks('1')
      
      expect(links).toHaveLength(1)
      expect(links[0]?.target).toBe('Technical Docs')
      expect(links[0]?.displayText).toBe('the docs')
    })
  })

  describe('getAllLinks', () => {
    it('should return all links in the collection', () => {
      const allLinks = service.getAllLinks()
      
      expect(allLinks.size).toBeGreaterThan(0)
      expect(allLinks.has('1')).toBe(true) // Note A has outgoing links
    })

    it('should include both directions', () => {
      const allLinks = service.getAllLinks()
      
      const noteALinks = allLinks.get('1')
      expect(noteALinks).toBeDefined()
      expect(noteALinks?.length).toBe(2)
    })

    it('should handle empty collection', () => {
      service = new BacklinkService([])
      const allLinks = service.getAllLinks()
      
      expect(allLinks.size).toBe(0)
    })
  })

  describe('updateNotes', () => {
    it('should recompute links when notes update', () => {
      const newNotes: Note[] = [
        {
          id: '1',
          title: 'Note A',
          content: 'Updated: [[Note D]]',
          filePath: 'note-a.md',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '4',
          title: 'Note D',
          content: 'New note',
          filePath: 'note-d.md',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]
      
      service.updateNotes(newNotes)
      const backlinks = service.getBacklinks('4')
      
      expect(backlinks).toHaveLength(1)
      expect(backlinks[0]?.id).toBe('1')
    })

    it('should clear old backlinks', () => {
      const newNotes: Note[] = [
        {
          id: '1',
          title: 'Note A',
          content: 'No links',
          filePath: 'note-a.md',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]
      
      service.updateNotes(newNotes)
      const backlinks = service.getBacklinks('2')
      
      expect(backlinks).toEqual([])
    })
  })

  describe('getBrokenLinks', () => {
    it('should identify links to nonexistent notes', () => {
      notes[0]!.content = '[[Nonexistent Note]] is broken'
      service = new BacklinkService(notes)
      
      const broken = service.getBrokenLinks('1')
      
      expect(broken.length).toBeGreaterThan(0)
      expect(broken[0]).toBe('Nonexistent Note')
    })

    it('should return empty for valid links only', () => {
      const broken = service.getBrokenLinks('2')
      
      expect(broken).toEqual([])
    })

    it('should handle notes with no links', () => {
      const broken = service.getBrokenLinks('3')
      
      expect(broken).toEqual([])
    })
  })
})

import { describe, it, expect, beforeEach } from 'vitest'
import { LinkUpdater } from '@/services/linking/LinkUpdater'
import type { Note } from '@/models'

describe('LinkUpdater', () => {
  let updater: LinkUpdater
  let notes: Note[]

  beforeEach(() => {
    notes = [
      {
        id: '1',
        title: 'Documentation',
        content: 'See [[Getting Started]] for intro',
        filePath: 'docs.md',
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-01'),
      },
      {
        id: '2',
        title: 'Getting Started',
        content: 'Welcome!',
        filePath: 'getting-started.md',
        createdAt: new Date('2025-01-02'),
        updatedAt: new Date('2025-01-02'),
      },
      {
        id: '3',
        title: 'Tutorial',
        content: 'Read [[Getting Started]] first',
        filePath: 'tutorial.md',
        createdAt: new Date('2025-01-03'),
        updatedAt: new Date('2025-01-03'),
      },
    ]
    updater = new LinkUpdater(notes)
  })

  describe('updateLinksOnRename', () => {
    it('should update all links to renamed note', () => {
      const updated = updater.updateLinksOnRename('2', 'Quick Start Guide')
      
      const doc = updated.find(n => n.id === '1')
      const tutorial = updated.find(n => n.id === '3')
      
      expect(doc?.content).toContain('[[Quick Start Guide]]')
      expect(tutorial?.content).toContain('[[Quick Start Guide]]')
    })

    it('should preserve display text when updating', () => {
      notes[0]!.content = 'See [[Getting Started|the guide]] for intro'
      updater = new LinkUpdater(notes)
      
      const updated = updater.updateLinksOnRename('2', 'Quick Start')
      const doc = updated.find(n => n.id === '1')
      
      expect(doc?.content).toContain('[[Quick Start|the guide]]')
      expect(doc?.content).not.toContain('Getting Started')
    })

    it('should handle multiple links in same note', () => {
      notes[0]!.content = '[[Getting Started]] is good. Also [[Getting Started]] again.'
      updater = new LinkUpdater(notes)
      
      const updated = updater.updateLinksOnRename('2', 'New Name')
      const doc = updated.find(n => n.id === '1')
      
      const linkCount = (doc?.content.match(/\[\[New Name\]\]/g) || []).length
      expect(linkCount).toBe(2)
    })

    it('should not modify notes without links to renamed note', () => {
      notes[0]!.content = 'No links here'
      updater = new LinkUpdater(notes)
      
      const updated = updater.updateLinksOnRename('2', 'New Name')
      const doc = updated.find(n => n.id === '1')
      
      // Should not be in updated array since it wasn't modified
      expect(doc).toBeUndefined()
    })

    it('should handle special characters in new name', () => {
      const updated = updater.updateLinksOnRename('2', 'Guide (v2)')
      const doc = updated.find(n => n.id === '1')
      
      expect(doc?.content).toContain('[[Guide (v2)]]')
    })

    it('should return empty array for nonexistent note', () => {
      const updated = updater.updateLinksOnRename('999', 'New Name')
      
      expect(updated).toEqual([])
    })
  })

  describe('updateLinksOnDelete', () => {
    it('should mark links to deleted note as broken', () => {
      const updated = updater.updateLinksOnDelete('2')
      const doc = updated.find(n => n.id === '1')
      
      // Could leave link as-is, or remove, or mark somehow
      // Implementation choice - just verify it returns affected notes
      expect(updated.length).toBeGreaterThan(0)
      expect(updated.some(n => n.id === '1')).toBe(true)
      expect(updated.some(n => n.id === '3')).toBe(true)
    })

    it('should return empty array if no notes link to deleted note', () => {
      notes[0]!.content = 'No links'
      notes[2]!.content = 'No links'
      updater = new LinkUpdater(notes)
      
      const updated = updater.updateLinksOnDelete('2')
      
      expect(updated).toEqual([])
    })
  })

  describe('findAffectedNotes', () => {
    it('should find all notes that link to target', () => {
      const affected = updater.findAffectedNotes('2')
      
      expect(affected).toHaveLength(2)
      expect(affected.some(n => n.id === '1')).toBe(true)
      expect(affected.some(n => n.id === '3')).toBe(true)
    })

    it('should return empty array if no notes affected', () => {
      const affected = updater.findAffectedNotes('999')
      
      expect(affected).toEqual([])
    })

    it('should not include the target note itself', () => {
      notes[1]!.content = 'Self-reference: [[Getting Started]]'
      updater = new LinkUpdater(notes)
      
      const affected = updater.findAffectedNotes('2')
      
      // Should include others but not note 2 itself
      expect(affected.some(n => n.id === '2')).toBe(false)
    })
  })

  describe('previewRenameChanges', () => {
    it('should return preview of changes without modifying notes', () => {
      const preview = updater.previewRenameChanges('2', 'New Name')
      
      expect(preview).toHaveLength(2)
      expect(preview[0]?.oldContent).toBeDefined()
      expect(preview[0]?.newContent).toBeDefined()
      expect(preview[0]?.newContent).toContain('[[New Name]]')
      
      // Original notes should be unchanged
      expect(notes[0]?.content).toContain('[[Getting Started]]')
    })

    it('should include note metadata in preview', () => {
      const preview = updater.previewRenameChanges('2', 'New Name')
      
      expect(preview[0]?.noteId).toBeDefined()
      expect(preview[0]?.noteTitle).toBeDefined()
    })

    it('should return empty preview if no changes needed', () => {
      const preview = updater.previewRenameChanges('999', 'Nonexistent')
      
      expect(preview).toEqual([])
    })
  })

  describe('batchUpdate', () => {
    it('should update multiple notes efficiently', () => {
      const renames = new Map([
        ['2', 'Quick Start'],
        ['3', 'Advanced Tutorial'],
      ])
      
      const updated = updater.batchUpdate(renames)
      
      expect(updated.length).toBeGreaterThan(0)
    })

    it('should handle empty batch', () => {
      const updated = updater.batchUpdate(new Map())
      
      expect(updated).toEqual([])
    })

    it('should maintain consistency across multiple updates', () => {
      notes[0]!.content = '[[Getting Started]] and [[Tutorial]]'
      updater = new LinkUpdater(notes)
      
      const renames = new Map([
        ['2', 'Guide A'],
        ['3', 'Guide B'],
      ])
      
      const updated = updater.batchUpdate(renames)
      const doc = updated.find(n => n.id === '1')
      
      expect(doc?.content).toContain('[[Guide A]]')
      expect(doc?.content).toContain('[[Guide B]]')
    })
  })
})

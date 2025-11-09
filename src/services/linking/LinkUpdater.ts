import type { Note } from '@/models'
import { parseWikiLinks, replaceLinkTarget } from './WikiLinkParser'
import { NoteTitleResolver } from './NoteTitleResolver'

/**
 * Preview of changes that would be made by a rename
 */
export interface RenamePreview {
  noteId: string
  noteTitle: string
  oldContent: string
  newContent: string
}

/**
 * LinkUpdater - Updates links when notes are renamed or deleted
 * 
 * Features:
 * - Auto-update all links when note is renamed
 * - Preserve custom display text
 * - Preview changes before applying
 * - Batch update support
 */
export class LinkUpdater {
  private notes: Note[]
  private resolver: NoteTitleResolver
  
  constructor(notes: Note[]) {
    this.notes = notes
    this.resolver = new NoteTitleResolver(notes)
  }
  
  /**
   * Update all links to a renamed note
   * @param noteId - ID of the renamed note
   * @param newTitle - New title for the note
   * @returns Array of updated notes
   */
  updateLinksOnRename(noteId: string, newTitle: string): Note[] {
    const targetNote = this.notes.find(n => n.id === noteId)
    if (!targetNote) {
      return []
    }
    
    const oldTitle = targetNote.title
    const affectedNotes = this.findAffectedNotes(noteId)
    const updatedNotes: Note[] = []
    
    for (const note of affectedNotes) {
      const newContent = replaceLinkTarget(note.content, oldTitle, newTitle)
      
      if (newContent !== note.content) {
        updatedNotes.push({
          ...note,
          content: newContent,
          updatedAt: new Date(),
        })
      }
    }
    
    return updatedNotes
  }
  
  /**
   * Handle links when a note is deleted
   * Returns notes that had links to the deleted note
   * @param noteId - ID of the deleted note
   * @returns Array of affected notes (for notification/cleanup)
   */
  updateLinksOnDelete(noteId: string): Note[] {
    const affectedNotes = this.findAffectedNotes(noteId)
    
    // We don't modify content on delete - just return affected notes
    // The links will become "broken" but remain in content
    return affectedNotes
  }
  
  /**
   * Find all notes that link to the target note
   * @param noteId - ID of the target note
   * @returns Array of notes with links to target
   */
  findAffectedNotes(noteId: string): Note[] {
    const targetNote = this.notes.find(n => n.id === noteId)
    if (!targetNote) {
      return []
    }
    
    const affected: Note[] = []
    
    for (const note of this.notes) {
      // Skip the target note itself
      if (note.id === noteId) {
        continue
      }
      
      const links = parseWikiLinks(note.content)
      const hasLink = links.some(link => {
        const resolved = this.resolver.resolveLink(link.target)
        return resolved?.id === noteId
      })
      
      if (hasLink) {
        affected.push(note)
      }
    }
    
    return affected
  }
  
  /**
   * Preview changes that would be made by renaming
   * Does not modify any notes
   * @param noteId - ID of the note to rename
   * @param newTitle - Proposed new title
   * @returns Array of previews showing old and new content
   */
  previewRenameChanges(noteId: string, newTitle: string): RenamePreview[] {
    const targetNote = this.notes.find(n => n.id === noteId)
    if (!targetNote) {
      return []
    }
    
    const oldTitle = targetNote.title
    const affectedNotes = this.findAffectedNotes(noteId)
    const previews: RenamePreview[] = []
    
    for (const note of affectedNotes) {
      const newContent = replaceLinkTarget(note.content, oldTitle, newTitle)
      
      if (newContent !== note.content) {
        previews.push({
          noteId: note.id,
          noteTitle: note.title,
          oldContent: note.content,
          newContent: newContent,
        })
      }
    }
    
    return previews
  }
  
  /**
   * Update multiple notes in a single batch
   * Useful for bulk rename operations
   * @param renames - Map of note IDs to new titles
   * @returns Array of all updated notes
   */
  batchUpdate(renames: Map<string, string>): Note[] {
    if (renames.size === 0) {
      return []
    }
    
    // Build a map of old titles to new titles
    const titleMap = new Map<string, string>()
    for (const [noteId, newTitle] of renames) {
      const note = this.notes.find(n => n.id === noteId)
      if (note) {
        titleMap.set(note.title, newTitle)
      }
    }
    
    const updatedNotes: Note[] = []
    
    // Update all affected notes
    for (const note of this.notes) {
      let content = note.content
      let hasChanges = false
      
      // Apply all renames to this note's content
      for (const [oldTitle, newTitle] of titleMap) {
        const newContent = replaceLinkTarget(content, oldTitle, newTitle)
        if (newContent !== content) {
          content = newContent
          hasChanges = true
        }
      }
      
      if (hasChanges) {
        updatedNotes.push({
          ...note,
          content,
          updatedAt: new Date(),
        })
      }
    }
    
    return updatedNotes
  }
  
  /**
   * Update the internal note list
   * @param notes - New notes to use
   */
  updateNotes(notes: Note[]): void {
    this.notes = notes
    this.resolver.updateNotes(notes)
  }
}

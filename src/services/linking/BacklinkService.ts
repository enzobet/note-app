import type { Note, NoteMetadata } from '@/models'
import { parseWikiLinks, type WikiLink } from './WikiLinkParser'
import { NoteTitleResolver } from './NoteTitleResolver'

/**
 * BacklinkService - Manages bidirectional note links
 * 
 * Computes:
 * - Backlinks (incoming links to a note)
 * - Outgoing links (links from a note)
 * - Broken links (links to nonexistent notes)
 */
export class BacklinkService {
  private notes: Note[]
  private resolver: NoteTitleResolver
  private linkCache: Map<string, WikiLink[]> = new Map()
  
  constructor(notes: Note[]) {
    this.notes = notes
    this.resolver = new NoteTitleResolver(notes)
    this.buildLinkCache()
  }
  
  /**
   * Get all notes that link to the specified note
   * @param noteId - ID of the target note
   * @returns Array of notes with incoming links
   */
  getBacklinks(noteId: string): NoteMetadata[] {
    const targetNote = this.notes.find(n => n.id === noteId)
    if (!targetNote) {
      return []
    }
    
    const backlinks: NoteMetadata[] = []
    
    for (const note of this.notes) {
      // Don't include self-references in backlinks
      if (note.id === noteId) {
        continue
      }
      
      const links = this.getOutgoingLinks(note.id)
      const hasLink = links.some(link => {
        const resolved = this.resolver.resolveLink(link.target)
        return resolved?.id === noteId
      })
      
      if (hasLink) {
        backlinks.push({
          id: note.id,
          title: note.title,
          filePath: note.filePath,
          createdAt: note.createdAt,
          updatedAt: note.updatedAt,
        })
      }
    }
    
    return backlinks
  }
  
  /**
   * Get count of incoming links to a note
   * @param noteId - ID of the target note
   * @returns Number of backlinks
   */
  getBacklinkCount(noteId: string): number {
    return this.getBacklinks(noteId).length
  }
  
  /**
   * Get all outgoing links from a note
   * @param noteId - ID of the source note
   * @returns Array of wiki links
   */
  getOutgoingLinks(noteId: string): WikiLink[] {
    const cached = this.linkCache.get(noteId)
    if (cached) {
      return cached
    }
    
    const note = this.notes.find(n => n.id === noteId)
    if (!note) {
      return []
    }
    
    const links = parseWikiLinks(note.content)
    this.linkCache.set(noteId, links)
    return links
  }
  
  /**
   * Get all links in the collection as a map
   * @returns Map of note IDs to their outgoing links
   */
  getAllLinks(): Map<string, WikiLink[]> {
    return new Map(this.linkCache)
  }
  
  /**
   * Update the internal note list and rebuild cache
   * @param notes - New notes to use
   */
  updateNotes(notes: Note[]): void {
    this.notes = notes
    this.resolver.updateNotes(notes)
    this.buildLinkCache()
  }
  
  /**
   * Get broken links (links to nonexistent notes) from a note
   * @param noteId - ID of the note to check
   * @returns Array of link targets that don't resolve
   */
  getBrokenLinks(noteId: string): string[] {
    const links = this.getOutgoingLinks(noteId)
    const broken: string[] = []
    
    for (const link of links) {
      const resolved = this.resolver.resolveLink(link.target)
      if (!resolved) {
        broken.push(link.target)
      }
    }
    
    return broken
  }
  
  /**
   * Check if a link target exists
   * @param target - Link target to check
   * @returns True if target resolves to a note
   */
  linkExists(target: string): boolean {
    const resolved = this.resolver.resolveLink(target)
    return resolved !== null
  }
  
  /**
   * Build the internal cache of links for all notes
   */
  private buildLinkCache(): void {
    this.linkCache.clear()
    
    for (const note of this.notes) {
      const links = parseWikiLinks(note.content)
      this.linkCache.set(note.id, links)
    }
  }
}

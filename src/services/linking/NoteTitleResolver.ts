import type { NoteMetadata } from '@/models'

/**
 * NoteTitleResolver - Resolves wiki link targets to actual notes
 * 
 * Uses fuzzy matching to handle:
 * - Case-insensitive matching
 * - Partial matches
 * - Minor typos
 */
export class NoteTitleResolver {
  private notes: NoteMetadata[]
  
  constructor(notes: NoteMetadata[]) {
    this.notes = notes
  }
  
  /**
   * Resolve a link target to a note
   * Prefers exact matches, then case-insensitive, then fuzzy
   * @param target - Link target to resolve
   * @returns Matching note or null
   */
  resolveLink(target: string): NoteMetadata | null {
    if (!target) {
      return null
    }
    
    const normalizedTarget = target.toLowerCase().trim()
    
    // Try exact match first
    const exactMatch = this.notes.find(
      note => note.title === target
    )
    if (exactMatch) {
      return exactMatch
    }
    
    // Try case-insensitive match
    const caseInsensitiveMatch = this.notes.find(
      note => note.title.toLowerCase() === normalizedTarget
    )
    if (caseInsensitiveMatch) {
      return caseInsensitiveMatch
    }
    
    // Try partial match (target is substring of title)
    const partialMatch = this.notes.find(
      note => note.title.toLowerCase().includes(normalizedTarget)
    )
    if (partialMatch) {
      return partialMatch
    }
    
    // Try fuzzy match (allowing minor differences)
    const fuzzyMatch = this.findFuzzyMatch(normalizedTarget)
    if (fuzzyMatch) {
      return fuzzyMatch
    }
    
    return null
  }
  
  /**
   * Get all notes that match the target
   * @param target - Target to search for
   * @returns Array of matching notes, sorted by relevance
   */
  getAllMatches(target: string): NoteMetadata[] {
    if (!target) {
      return []
    }
    
    const normalizedTarget = target.toLowerCase().trim()
    const matches: Array<{ note: NoteMetadata; score: number }> = []
    
    for (const note of this.notes) {
      const normalizedTitle = note.title.toLowerCase()
      
      // Exact match - highest score
      if (note.title === target) {
        matches.push({ note, score: 1000 })
        continue
      }
      
      // Case-insensitive exact match
      if (normalizedTitle === normalizedTarget) {
        matches.push({ note, score: 900 })
        continue
      }
      
      // Title starts with target
      if (normalizedTitle.startsWith(normalizedTarget)) {
        matches.push({ note, score: 800 })
        continue
      }
      
      // Title contains target
      if (normalizedTitle.includes(normalizedTarget)) {
        matches.push({ note, score: 700 })
        continue
      }
      
      // Fuzzy match
      const similarity = this.calculateSimilarity(normalizedTarget, normalizedTitle)
      if (similarity > 0.6) {
        matches.push({ note, score: similarity * 600 })
      }
    }
    
    // Sort by score (descending)
    matches.sort((a, b) => b.score - a.score)
    
    return matches.map(m => m.note)
  }
  
  /**
   * Update the internal note list
   * @param notes - New notes to use
   */
  updateNotes(notes: NoteMetadata[]): void {
    this.notes = notes
  }
  
  /**
   * Find a fuzzy match allowing for typos and word order differences
   */
  private findFuzzyMatch(target: string): NoteMetadata | null {
    let bestMatch: NoteMetadata | null = null
    let bestSimilarity = 0
    
    // Split into words for word-order matching
    const targetWords = target.toLowerCase().split(/\s+/)
    
    for (const note of this.notes) {
      const titleWords = note.title.toLowerCase().split(/\s+/)
      
      // Check if all target words are in title (word order independent)
      const allWordsPresent = targetWords.every(word => 
        titleWords.some(titleWord => 
          titleWord.includes(word) || word.includes(titleWord)
        )
      )
      
      if (allWordsPresent && targetWords.length === titleWords.length) {
        // Perfect word-order-independent match
        return note
      }
      
      // Calculate string similarity
      const similarity = this.calculateSimilarity(
        target,
        note.title.toLowerCase()
      )
      
      // Require at least 70% similarity for fuzzy match
      if (similarity > 0.7 && similarity > bestSimilarity) {
        bestMatch = note
        bestSimilarity = similarity
      }
    }
    
    return bestMatch
  }
  
  /**
   * Calculate similarity between two strings (0-1)
   * Uses Levenshtein distance normalized by length
   */
  private calculateSimilarity(str1: string, str2: string): number {
    // Handle edge cases
    if (str1 === str2) return 1
    if (str1.length === 0 || str2.length === 0) return 0
    
    // Calculate Levenshtein distance
    const distance = this.levenshteinDistance(str1, str2)
    const maxLength = Math.max(str1.length, str2.length)
    
    // Convert distance to similarity score (0-1)
    return 1 - distance / maxLength
  }
  
  /**
   * Calculate Levenshtein distance between two strings
   * Measures minimum number of edits needed to transform str1 into str2
   */
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = []
    
    // Initialize matrix
    for (let i = 0; i <= str1.length; i++) {
      matrix[i] = [i]
    }
    
    for (let j = 0; j <= str2.length; j++) {
      matrix[0]![j] = j
    }
    
    // Fill matrix
    for (let i = 1; i <= str1.length; i++) {
      for (let j = 1; j <= str2.length; j++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1
        
        matrix[i]![j] = Math.min(
          matrix[i - 1]![j]! + 1,      // deletion
          matrix[i]![j - 1]! + 1,      // insertion
          matrix[i - 1]![j - 1]! + cost // substitution
        )
      }
    }
    
    return matrix[str1.length]![str2.length]!
  }
}

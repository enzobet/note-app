import { describe, it, expect } from 'vitest'
import { validateNoteTitle, validateNoteContent, validateNoteTags } from '@/utils/validation'
import { NOTE_CONSTRAINTS } from '@/models/Note'

describe('Note Model Validation', () => {
  describe('validateNoteTitle', () => {
    it('should accept valid note titles', () => {
      const result = validateNoteTitle('My Note Title')
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject empty titles', () => {
      const result = validateNoteTitle('')
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Title cannot be empty')
    })

    it('should reject titles with invalid characters', () => {
      const result = validateNoteTitle('Invalid/Title:With*Chars')
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should reject titles exceeding maximum length', () => {
      const longTitle = 'a'.repeat(NOTE_CONSTRAINTS.TITLE_MAX_LENGTH + 1)
      const result = validateNoteTitle(longTitle)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain(
        `Title must not exceed ${NOTE_CONSTRAINTS.TITLE_MAX_LENGTH} characters`
      )
    })

    it('should accept titles at maximum length', () => {
      const maxTitle = 'a'.repeat(NOTE_CONSTRAINTS.TITLE_MAX_LENGTH)
      const result = validateNoteTitle(maxTitle)
      expect(result.valid).toBe(true)
    })
  })

  describe('validateNoteContent', () => {
    it('should accept content under size limit', () => {
      const content = 'This is my note content with markdown\n\n## Heading\n\n- List item'
      const result = validateNoteContent(content)
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject content exceeding maximum size', () => {
      // Create content larger than 10MB
      const largeContent = 'a'.repeat(NOTE_CONSTRAINTS.CONTENT_MAX_SIZE + 1000)
      const result = validateNoteContent(largeContent)
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should accept empty content', () => {
      const result = validateNoteContent('')
      expect(result.valid).toBe(true)
    })
  })

  describe('validateNoteTags', () => {
    it('should accept valid tags', () => {
      const result = validateNoteTags(['tag1', 'tag-2', 'tag_3'])
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject too many tags', () => {
      const tooManyTags = Array.from({ length: NOTE_CONSTRAINTS.MAX_TAGS + 1 }, (_, i) => `tag${i}`)
      const result = validateNoteTags(tooManyTags)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain(`Maximum ${NOTE_CONSTRAINTS.MAX_TAGS} tags allowed`)
    })

    it('should reject tags with invalid characters', () => {
      const result = validateNoteTags(['valid-tag', 'invalid tag with spaces'])
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should reject tags exceeding maximum length', () => {
      const longTag = 'a'.repeat(NOTE_CONSTRAINTS.TAG_MAX_LENGTH + 1)
      const result = validateNoteTags([longTag])
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should accept empty tags array', () => {
      const result = validateNoteTags([])
      expect(result.valid).toBe(true)
    })
  })
})

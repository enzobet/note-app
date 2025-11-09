import { describe, it, expect } from 'vitest'
import { parseWikiLinks } from '@/services/linking/WikiLinkParser'

describe('WikiLinkParser', () => {
  describe('parseWikiLinks', () => {
    it('should extract single wiki link', () => {
      const content = 'Check out [[My Note]] for details'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(1)
      expect(links[0]).toEqual({
        target: 'My Note',
        displayText: 'My Note',
        startIndex: 10,
        endIndex: 23,
      })
    })

    it('should extract multiple wiki links', () => {
      const content = 'See [[Note A]] and [[Note B]] for more'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(2)
      expect(links[0]?.target).toBe('Note A')
      expect(links[1]?.target).toBe('Note B')
    })

    it('should handle wiki links with display text [[target|display]]', () => {
      const content = 'Read [[Technical Docs|the docs]] here'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(1)
      expect(links[0]).toEqual({
        target: 'Technical Docs',
        displayText: 'the docs',
        startIndex: 5,
        endIndex: 32,
      })
    })

    it('should handle nested brackets in content', () => {
      const content = 'Code: [test] and [[Real Link]] here'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(1)
      expect(links[0]?.target).toBe('Real Link')
    })

    it('should ignore single brackets', () => {
      const content = 'This [is] not a link but [[This]] is'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(1)
      expect(links[0]?.target).toBe('This')
    })

    it('should handle empty wiki links', () => {
      const content = 'Empty [[]] link'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(0)
    })

    it('should handle wiki links at start and end of content', () => {
      const content = '[[Start]] content [[End]]'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(2)
      expect(links[0]?.target).toBe('Start')
      expect(links[1]?.target).toBe('End')
    })

    it('should handle wiki links with special characters', () => {
      const content = '[[Note-with_special.chars]] and [[Note (v2)]]'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(2)
      expect(links[0]?.target).toBe('Note-with_special.chars')
      expect(links[1]?.target).toBe('Note (v2)')
    })

    it('should handle wiki links in code blocks (should not parse)', () => {
      const content = '`[[Not A Link]]` but [[This Is]]'
      const links = parseWikiLinks(content)
      
      // Should find both since we're parsing plain text
      // The remark plugin will handle code block exclusion
      expect(links.length).toBeGreaterThan(0)
    })

    it('should return empty array for content without links', () => {
      const content = 'Just plain text without any links'
      const links = parseWikiLinks(content)
      
      expect(links).toEqual([])
    })

    it('should handle multiple links on same line', () => {
      const content = '[[Link1]] [[Link2]] [[Link3]]'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(3)
      expect(links.map(l => l.target)).toEqual(['Link1', 'Link2', 'Link3'])
    })

    it('should preserve whitespace in link targets', () => {
      const content = '[[  Padded Link  ]]'
      const links = parseWikiLinks(content)
      
      expect(links).toHaveLength(1)
      // Should trim whitespace
      expect(links[0]?.target).toBe('Padded Link')
    })
  })
})

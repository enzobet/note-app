import { describe, it, expect } from 'vitest'
import { sanitizePath, validatePath, normalizePath, joinPaths, getFileName } from '@/utils/pathUtils'

describe('Path Utils', () => {
  describe('sanitizePath', () => {
    it('should remove invalid characters from path', () => {
      expect(sanitizePath('test<>:"|?*file.md')).toBe('test-file.md')
    })

    it('should handle multiple slashes', () => {
      expect(sanitizePath('path//to///file.md')).toBe('path/to/file.md')
    })

    it('should trim whitespace', () => {
      expect(sanitizePath('  path/to/file.md  ')).toBe('path/to/file.md')
    })

    it('should handle windows-style paths', () => {
      expect(sanitizePath('C:\\Users\\test\\file.md')).toBe('C:/Users/test/file.md')
    })
  })

  describe('validatePath', () => {
    it('should accept valid paths', () => {
      expect(validatePath('notes/test.md')).toBe(true)
      expect(validatePath('/absolute/path/file.md')).toBe(true)
    })

    it('should reject paths with invalid characters', () => {
      expect(validatePath('test<file>.md')).toBe(false)
      expect(validatePath('test:file.md')).toBe(false)
    })

    it('should reject empty paths', () => {
      expect(validatePath('')).toBe(false)
      expect(validatePath('   ')).toBe(false)
    })

    it('should reject paths with ../ (directory traversal)', () => {
      expect(validatePath('../secret/file.md')).toBe(false)
      expect(validatePath('notes/../../etc/passwd')).toBe(false)
    })
  })

  describe('normalizePath', () => {
    it('should normalize path separators', () => {
      expect(normalizePath('path\\to\\file')).toBe('path/to/file')
    })

    it('should remove trailing slashes', () => {
      expect(normalizePath('path/to/dir/')).toBe('path/to/dir')
    })

    it('should collapse redundant slashes', () => {
      expect(normalizePath('path///to//file')).toBe('path/to/file')
    })

    it('should handle relative paths', () => {
      expect(normalizePath('./path/to/file')).toBe('path/to/file')
    })
  })

  describe('joinPaths', () => {
    it('should join path segments', () => {
      expect(joinPaths('notes', 'subfolder', 'file.md')).toBe('notes/subfolder/file.md')
    })

    it('should handle leading slashes', () => {
      expect(joinPaths('/root', 'notes', 'file.md')).toBe('/root/notes/file.md')
    })

    it('should handle trailing slashes', () => {
      expect(joinPaths('notes/', '/subfolder/', 'file.md')).toBe('notes/subfolder/file.md')
    })

    it('should handle empty segments', () => {
      expect(joinPaths('notes', '', 'file.md')).toBe('notes/file.md')
    })
  })

  describe('getFileName', () => {
    it('should extract filename from path', () => {
      expect(getFileName('notes/subfolder/test.md')).toBe('test.md')
    })

    it('should handle paths without directories', () => {
      expect(getFileName('file.md')).toBe('file.md')
    })

    it('should handle absolute paths', () => {
      expect(getFileName('/absolute/path/to/file.md')).toBe('file.md')
    })

    it('should handle windows paths', () => {
      expect(getFileName('C:\\Users\\test\\file.md')).toBe('file.md')
    })
  })
})

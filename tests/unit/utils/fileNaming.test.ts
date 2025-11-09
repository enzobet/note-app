import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  generateTimestampedFilename,
  sanitizeFilename,
  generateUniqueFilename,
  extractExtension,
  isValidFilename,
} from '@/utils/fileNaming';

describe('fileNaming', () => {
  beforeEach(() => {
    // Mock Date.now() for consistent timestamps
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-09T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('generateTimestampedFilename', () => {
    it('should prepend timestamp to filename', () => {
      const result = generateTimestampedFilename('test.txt');

      expect(result).toMatch(/^\d{8}-\d{6}-test\.txt$/);
      expect(result).toBe('20250109-120000-test.txt');
    });

    it('should handle filenames without extension', () => {
      const result = generateTimestampedFilename('test');

      expect(result).toBe('20250109-120000-test');
    });

    it('should handle filenames with multiple dots', () => {
      const result = generateTimestampedFilename('my.file.test.txt');

      expect(result).toBe('20250109-120000-my.file.test.txt');
    });

    it('should preserve complex extensions', () => {
      const result = generateTimestampedFilename('archive.tar.gz');

      expect(result).toBe('20250109-120000-archive.tar.gz');
    });
  });

  describe('sanitizeFilename', () => {
    it('should remove invalid characters', () => {
      const result = sanitizeFilename('test<>:"/\\|?*file.txt');

      expect(result).toBe('testfile.txt');
    });

    it('should replace spaces with hyphens', () => {
      const result = sanitizeFilename('my test file.txt');

      expect(result).toBe('my-test-file.txt');
    });

    it('should convert to lowercase', () => {
      const result = sanitizeFilename('MyTestFile.TXT');

      expect(result).toBe('mytestfile.txt');
    });

    it('should remove leading/trailing dots', () => {
      const result = sanitizeFilename('...test...txt...');

      expect(result).toBe('test...txt');
    });

    it('should handle unicode characters', () => {
      const result = sanitizeFilename('café-résumé.pdf');

      expect(result).toBe('café-résumé.pdf');
    });

    it('should truncate long filenames to 255 characters', () => {
      const longName = 'a'.repeat(300) + '.txt';
      const result = sanitizeFilename(longName);

      expect(result.length).toBeLessThanOrEqual(255);
      expect(result.endsWith('.txt')).toBe(true);
    });

    it('should handle empty filename', () => {
      const result = sanitizeFilename('');

      expect(result).toBe('untitled');
    });

    it('should handle filename with only invalid characters', () => {
      const result = sanitizeFilename('<>:"/\\|?*');

      expect(result).toBe('untitled');
    });
  });

  describe('generateUniqueFilename', () => {
    it('should append number to duplicate filename', () => {
      const existingFiles = ['test.txt', 'test-1.txt'];
      const result = generateUniqueFilename('test.txt', existingFiles);

      expect(result).toBe('test-2.txt');
    });

    it('should return original if no conflict', () => {
      const existingFiles = ['other.txt'];
      const result = generateUniqueFilename('test.txt', existingFiles);

      expect(result).toBe('test.txt');
    });

    it('should handle files without extension', () => {
      const existingFiles = ['test', 'test-1'];
      const result = generateUniqueFilename('test', existingFiles);

      expect(result).toBe('test-2');
    });

    it('should find next available number', () => {
      const existingFiles = ['test.txt', 'test-1.txt', 'test-2.txt', 'test-5.txt'];
      const result = generateUniqueFilename('test.txt', existingFiles);

      expect(result).toBe('test-3.txt');
    });

    it('should handle empty existing files array', () => {
      const result = generateUniqueFilename('test.txt', []);

      expect(result).toBe('test.txt');
    });
  });

  describe('extractExtension', () => {
    it('should extract single extension', () => {
      const result = extractExtension('test.txt');

      expect(result).toBe('.txt');
    });

    it('should extract compound extension', () => {
      const result = extractExtension('archive.tar.gz');

      expect(result).toBe('.tar.gz');
    });

    it('should return empty string for no extension', () => {
      const result = extractExtension('test');

      expect(result).toBe('');
    });

    it('should handle hidden files', () => {
      const result = extractExtension('.gitignore');

      expect(result).toBe('');
    });

    it('should handle hidden files with extension', () => {
      const result = extractExtension('.env.local');

      expect(result).toBe('.local');
    });
  });

  describe('isValidFilename', () => {
    it('should accept valid filename', () => {
      expect(isValidFilename('test.txt')).toBe(true);
      expect(isValidFilename('my-file_123.pdf')).toBe(true);
      expect(isValidFilename('café.txt')).toBe(true);
    });

    it('should reject filename with invalid characters', () => {
      expect(isValidFilename('test<>.txt')).toBe(false);
      expect(isValidFilename('test|file.txt')).toBe(false);
      expect(isValidFilename('test:file.txt')).toBe(false);
    });

    it('should reject empty filename', () => {
      expect(isValidFilename('')).toBe(false);
    });

    it('should reject filename exceeding 255 characters', () => {
      const longName = 'a'.repeat(300);
      expect(isValidFilename(longName)).toBe(false);
    });

    it('should reject reserved names', () => {
      expect(isValidFilename('CON')).toBe(false);
      expect(isValidFilename('PRN')).toBe(false);
      expect(isValidFilename('AUX')).toBe(false);
      expect(isValidFilename('NUL')).toBe(false);
    });

    it('should accept reserved names with extension', () => {
      expect(isValidFilename('CON.txt')).toBe(true);
      expect(isValidFilename('PRN.pdf')).toBe(true);
    });
  });
});

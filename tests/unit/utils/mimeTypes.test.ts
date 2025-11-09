import { describe, it, expect } from 'vitest';
import {
  detectMimeType,
  isImageType,
  isDocumentType,
  isAllowedType,
  getMimeTypeFromExtension,
  getExtensionFromMimeType,
  ALLOWED_MIME_TYPES,
} from '@/utils/mimeTypes';

describe('mimeTypes', () => {
  describe('detectMimeType', () => {
    it('should detect MIME type from file extension', () => {
      expect(detectMimeType('test.jpg')).toBe('image/jpeg');
      expect(detectMimeType('test.png')).toBe('image/png');
      expect(detectMimeType('test.pdf')).toBe('application/pdf');
      expect(detectMimeType('test.txt')).toBe('text/plain');
      expect(detectMimeType('test.md')).toBe('text/markdown');
    });

    it('should be case-insensitive', () => {
      expect(detectMimeType('test.JPG')).toBe('image/jpeg');
      expect(detectMimeType('test.PNG')).toBe('image/png');
      expect(detectMimeType('test.PDF')).toBe('application/pdf');
    });

    it('should return application/octet-stream for unknown extensions', () => {
      expect(detectMimeType('test.xyz')).toBe('application/octet-stream');
      expect(detectMimeType('test')).toBe('application/octet-stream');
    });

    it('should handle files with multiple dots', () => {
      expect(detectMimeType('my.file.test.jpg')).toBe('image/jpeg');
      expect(detectMimeType('archive.tar.gz')).toBe('application/gzip');
    });

    it('should handle hidden files', () => {
      expect(detectMimeType('.gitignore')).toBe('application/octet-stream');
      expect(detectMimeType('.env')).toBe('application/octet-stream');
    });
  });

  describe('isImageType', () => {
    it('should identify image MIME types', () => {
      expect(isImageType('image/png')).toBe(true);
      expect(isImageType('image/jpeg')).toBe(true);
      expect(isImageType('image/gif')).toBe(true);
      expect(isImageType('image/webp')).toBe(true);
      expect(isImageType('image/svg+xml')).toBe(true);
    });

    it('should reject non-image types', () => {
      expect(isImageType('application/pdf')).toBe(false);
      expect(isImageType('text/plain')).toBe(false);
      expect(isImageType('video/mp4')).toBe(false);
    });

    it('should be case-insensitive', () => {
      expect(isImageType('IMAGE/PNG')).toBe(true);
      expect(isImageType('Image/Jpeg')).toBe(true);
    });
  });

  describe('isDocumentType', () => {
    it('should identify document MIME types', () => {
      expect(isDocumentType('application/pdf')).toBe(true);
      expect(isDocumentType('text/plain')).toBe(true);
      expect(isDocumentType('text/markdown')).toBe(true);
      expect(isDocumentType('application/msword')).toBe(true);
      expect(isDocumentType('application/vnd.openxmlformats-officedocument.wordprocessingml.document')).toBe(true);
    });

    it('should reject non-document types', () => {
      expect(isDocumentType('image/png')).toBe(false);
      expect(isDocumentType('video/mp4')).toBe(false);
      expect(isDocumentType('audio/mpeg')).toBe(false);
    });
  });

  describe('isAllowedType', () => {
    it('should allow images', () => {
      expect(isAllowedType('image/png')).toBe(true);
      expect(isAllowedType('image/jpeg')).toBe(true);
      expect(isAllowedType('image/gif')).toBe(true);
      expect(isAllowedType('image/webp')).toBe(true);
      expect(isAllowedType('image/svg+xml')).toBe(true);
    });

    it('should allow documents', () => {
      expect(isAllowedType('application/pdf')).toBe(true);
      expect(isAllowedType('text/plain')).toBe(true);
      expect(isAllowedType('text/markdown')).toBe(true);
    });

    it('should allow archives', () => {
      expect(isAllowedType('application/zip')).toBe(true);
      expect(isAllowedType('application/x-tar')).toBe(true);
      expect(isAllowedType('application/gzip')).toBe(true);
    });

    it('should reject disallowed types', () => {
      expect(isAllowedType('application/x-msdownload')).toBe(false); // .exe
      expect(isAllowedType('application/x-sh')).toBe(false); // shell scripts
      expect(isAllowedType('application/x-executable')).toBe(false);
    });

    it('should reject unknown types', () => {
      expect(isAllowedType('application/octet-stream')).toBe(false);
      expect(isAllowedType('unknown/type')).toBe(false);
    });
  });

  describe('getMimeTypeFromExtension', () => {
    it('should return MIME type for known extension', () => {
      expect(getMimeTypeFromExtension('.jpg')).toBe('image/jpeg');
      expect(getMimeTypeFromExtension('.png')).toBe('image/png');
      expect(getMimeTypeFromExtension('.pdf')).toBe('application/pdf');
    });

    it('should handle extension without leading dot', () => {
      expect(getMimeTypeFromExtension('jpg')).toBe('image/jpeg');
      expect(getMimeTypeFromExtension('png')).toBe('image/png');
    });

    it('should return null for unknown extension', () => {
      expect(getMimeTypeFromExtension('.xyz')).toBeNull();
      expect(getMimeTypeFromExtension('unknown')).toBeNull();
    });

    it('should be case-insensitive', () => {
      expect(getMimeTypeFromExtension('.JPG')).toBe('image/jpeg');
      expect(getMimeTypeFromExtension('.PNG')).toBe('image/png');
    });
  });

  describe('getExtensionFromMimeType', () => {
    it('should return extension for known MIME type', () => {
      expect(getExtensionFromMimeType('image/jpeg')).toBe('.jpg');
      expect(getExtensionFromMimeType('image/png')).toBe('.png');
      expect(getExtensionFromMimeType('application/pdf')).toBe('.pdf');
      expect(getExtensionFromMimeType('text/plain')).toBe('.txt');
    });

    it('should return null for unknown MIME type', () => {
      expect(getExtensionFromMimeType('unknown/type')).toBeNull();
      expect(getExtensionFromMimeType('application/x-unknown')).toBeNull();
    });

    it('should be case-insensitive', () => {
      expect(getExtensionFromMimeType('IMAGE/JPEG')).toBe('.jpg');
      expect(getExtensionFromMimeType('Image/Png')).toBe('.png');
    });

    it('should return first extension for types with multiple extensions', () => {
      // JPEG has both .jpg and .jpeg
      const result = getExtensionFromMimeType('image/jpeg');
      expect(['.jpg', '.jpeg']).toContain(result);
    });
  });

  describe('ALLOWED_MIME_TYPES', () => {
    it('should export list of allowed MIME types', () => {
      expect(ALLOWED_MIME_TYPES).toBeInstanceOf(Array);
      expect(ALLOWED_MIME_TYPES.length).toBeGreaterThan(0);
    });

    it('should include common image types', () => {
      expect(ALLOWED_MIME_TYPES).toContain('image/png');
      expect(ALLOWED_MIME_TYPES).toContain('image/jpeg');
      expect(ALLOWED_MIME_TYPES).toContain('image/gif');
    });

    it('should include common document types', () => {
      expect(ALLOWED_MIME_TYPES).toContain('application/pdf');
      expect(ALLOWED_MIME_TYPES).toContain('text/plain');
      expect(ALLOWED_MIME_TYPES).toContain('text/markdown');
    });

    it('should not include disallowed types', () => {
      expect(ALLOWED_MIME_TYPES).not.toContain('application/x-msdownload');
      expect(ALLOWED_MIME_TYPES).not.toContain('application/x-sh');
    });
  });
});

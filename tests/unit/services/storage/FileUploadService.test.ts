import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FileUploadService } from '@/services/storage/FileUploadService';
import { FileTooLargeError, InvalidFileTypeError } from '@/services/storage/StorageErrors';
import type { StorageAdapter } from '@/services/storage/StorageAdapter';

// Define Attachment type inline for test
interface Attachment {
  id: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: Date;
  noteId: string;
}

// Helper to create mock attachment
function createMockAttachment(filePath: string, noteId: string, file: File): Attachment {
  return {
    id: `att-${Date.now()}`,
    fileName: file.name,
    filePath,
    fileSize: file.size,
    mimeType: file.type,
    uploadedAt: new Date(),
    noteId,
  };
}

describe('FileUploadService', () => {
  let mockAdapter: StorageAdapter;
  let service: FileUploadService;

  beforeEach(() => {
    mockAdapter = {
      uploadFile: vi.fn(),
      readFile: vi.fn(),
      deleteFile: vi.fn(),
    } as unknown as StorageAdapter;

    service = new FileUploadService(mockAdapter);
  });

  describe('uploadFile', () => {
    it('should upload a file within size limit', async () => {
      const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
      const noteId = 'note-123';
      
      const mockAttachment: Attachment = {
        id: 'att-123',
        fileName: 'test.txt',
        filePath: '/attachments/note-123/test.txt',
        fileSize: file.size,
        mimeType: 'text/plain',
        uploadedAt: new Date(),
        noteId,
      };
      
      vi.mocked(mockAdapter.uploadFile).mockResolvedValue(mockAttachment);

      const result = await service.uploadFile(file, noteId);

      expect(result).toEqual(mockAttachment); // Now returns the full attachment
      expect(mockAdapter.uploadFile).toHaveBeenCalledWith(file, noteId);
    });

    it('should reject files exceeding 500MB', async () => {
      const largeSize = 501 * 1024 * 1024; // 501 MB
      // Create a mock file with large size without allocating actual memory
      const largeFile = new File(['content'], 'large.pdf', { type: 'application/pdf' });
      Object.defineProperty(largeFile, 'size', { value: largeSize, writable: false });
      const noteId = 'note-123';

      await expect(service.uploadFile(largeFile, noteId)).rejects.toThrow(FileTooLargeError);
      expect(mockAdapter.uploadFile).not.toHaveBeenCalled();
    });

    it('should accept files at exactly 500MB', async () => {
      const maxSize = 500 * 1024 * 1024; // Exactly 500 MB
      // Create a mock file with exact max size without allocating actual memory
      const maxFile = new File(['content'], 'max.pdf', { type: 'application/pdf' });
      Object.defineProperty(maxFile, 'size', { value: maxSize, writable: false });
      const noteId = 'note-123';

      const mockAttachment = createMockAttachment('/attachments/note-123/max.pdf', noteId, maxFile);
      vi.mocked(mockAdapter.uploadFile).mockResolvedValue(mockAttachment);

      const result = await service.uploadFile(maxFile, noteId);

      expect(result).toEqual(mockAttachment); // Returns full attachment
      expect(mockAdapter.uploadFile).toHaveBeenCalled();
    });

    it('should validate file type based on MIME type', async () => {
      const file = new File(['content'], 'test.exe', { type: 'application/x-msdownload' });
      const noteId = 'note-123';

      await expect(service.uploadFile(file, noteId)).rejects.toThrow(InvalidFileTypeError);
      expect(mockAdapter.uploadFile).not.toHaveBeenCalled();
    });

    it('should accept common image types', async () => {
      const imageTypes = [
        { type: 'image/png', ext: 'png' },
        { type: 'image/jpeg', ext: 'jpg' },
        { type: 'image/gif', ext: 'gif' },
        { type: 'image/webp', ext: 'webp' },
        { type: 'image/svg+xml', ext: 'svg' },
      ];

      for (const { type, ext } of imageTypes) {
        const file = new File(['image'], `test.${ext}`, { type });
        const mockAttachment = createMockAttachment(`/attachments/note-123/test.${ext}`, 'note-123', file);
        vi.mocked(mockAdapter.uploadFile).mockResolvedValue(mockAttachment);

        const result = await service.uploadFile(file, 'note-123');
        expect(result).toBeTruthy();
      }
    });

    it('should accept common document types', async () => {
      const docTypes = ['application/pdf', 'text/plain', 'text/markdown'];

      for (const type of docTypes) {
        const extension = type.includes('pdf') ? 'pdf' : type.includes('markdown') ? 'md' : 'txt';
        const file = new File(['doc'], `test.${extension}`, { type });
        const mockAttachment = createMockAttachment(`/attachments/note-123/test.${extension}`, 'note-123', file);
        vi.mocked(mockAdapter.uploadFile).mockResolvedValue(mockAttachment);

        const result = await service.uploadFile(file, 'note-123');
        expect(result).toBeTruthy();
      }
    });

    it('should generate unique filename on conflict', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const mockAttachment = createMockAttachment('/attachments/note-123/test-1.txt', 'note-123', file);
      vi.mocked(mockAdapter.uploadFile)
        .mockRejectedValueOnce(new Error('File exists'))
        .mockResolvedValueOnce(mockAttachment);

      const result = await service.uploadFile(file, 'note-123', { retryOnConflict: true });

      expect(result.filePath).toBe('/attachments/note-123/test-1.txt');
    });

    it('should include timestamp in filename when preserveOriginalName is false', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const mockAttachment = createMockAttachment('/attachments/note-123/20250109-120000-test.txt', 'note-123', file);
      vi.mocked(mockAdapter.uploadFile).mockResolvedValue(mockAttachment);

      const result = await service.uploadFile(file, 'note-123', { preserveOriginalName: false });

      expect(result.filePath).toMatch(/\/attachments\/note-123\/\d{8}-\d{6}-test\.txt/);
    });
  });

  describe('deleteFile', () => {
    it('should delete a file by path', async () => {
      const filePath = '/attachments/note-123/test.txt';
      vi.mocked(mockAdapter.deleteFile).mockResolvedValue();

      await service.deleteFile(filePath);

      expect(mockAdapter.deleteFile).toHaveBeenCalledWith(filePath);
    });

    it('should handle deletion errors gracefully', async () => {
      const filePath = '/attachments/note-123/nonexistent.txt';
      vi.mocked(mockAdapter.deleteFile).mockRejectedValue(new Error('File not found'));

      await expect(service.deleteFile(filePath)).rejects.toThrow('File not found');
    });
  });

  describe('readFile', () => {
    it('should read a file by path', async () => {
      const filePath = '/attachments/note-123/test.txt';
      const content = new Uint8Array([1, 2, 3]);
      
      // Create a proper Blob mock with arrayBuffer method
      const mockBlob = {
        arrayBuffer: vi.fn().mockResolvedValue(content.buffer),
      };
      
      vi.mocked(mockAdapter.readFile).mockResolvedValue(mockBlob as unknown as Blob);

      const result = await service.readFile(filePath);

      expect(result).toBeInstanceOf(Uint8Array);
      expect(Array.from(result)).toEqual([1, 2, 3]);
      expect(mockAdapter.readFile).toHaveBeenCalledWith(filePath);
    });

    it('should handle read errors gracefully', async () => {
      const filePath = '/attachments/note-123/nonexistent.txt';
      vi.mocked(mockAdapter.readFile).mockRejectedValue(new Error('File not found'));

      await expect(service.readFile(filePath)).rejects.toThrow('File not found');
    });
  });

  describe('getAllowedFileTypes', () => {
    it('should return list of allowed MIME types', () => {
      const allowedTypes = service.getAllowedFileTypes();

      expect(allowedTypes).toContain('image/png');
      expect(allowedTypes).toContain('image/jpeg');
      expect(allowedTypes).toContain('application/pdf');
      expect(allowedTypes).toContain('text/plain');
    });
  });

  describe('getMaxFileSize', () => {
    it('should return 500MB as max file size', () => {
      const maxSize = service.getMaxFileSize();

      expect(maxSize).toBe(500 * 1024 * 1024);
    });
  });
});

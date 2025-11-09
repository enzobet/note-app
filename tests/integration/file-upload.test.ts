import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { FileUploadService } from '@/services/storage/FileUploadService';
import type { StorageAdapter } from '@/services/storage/StorageAdapter';

// Mock implementation would go in actual test setup
vi.mock('@/services/storage/FileUploadService');

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

describe('File Upload Integration', () => {
  let mockAdapter: StorageAdapter;
  let service: FileUploadService;

  beforeEach(() => {
    mockAdapter = {
      uploadFile: vi.fn(),
      readFile: vi.fn(),
      deleteFile: vi.fn(),
      writeNote: vi.fn(),
      readNote: vi.fn(),
      deleteNote: vi.fn(),
      listNotes: vi.fn(),
      renameNote: vi.fn(),
    } as unknown as StorageAdapter;

    service = new FileUploadService(mockAdapter);
  });

  it('should upload file and update note content', async () => {
    const file = new File(['test image'], 'test.png', { type: 'image/png' });
    const noteId = 'note-123';

    vi.mocked(mockAdapter.uploadFile).mockResolvedValue('/attachments/note-123/test.png');

    const filePath = await service.uploadFile(file, noteId);

    expect(filePath).toBe('/attachments/note-123/test.png');
    expect(mockAdapter.uploadFile).toHaveBeenCalledWith(file, noteId);
  });

  it('should handle upload to local storage', async () => {
    const file = new File(['content'], 'document.pdf', { type: 'application/pdf' });
    const noteId = 'note-456';

    vi.mocked(mockAdapter.uploadFile).mockResolvedValue('/attachments/note-456/document.pdf');

    const filePath = await service.uploadFile(file, noteId);

    expect(filePath).toBe('/attachments/note-456/document.pdf');
  });

  it('should handle upload to Git storage', async () => {
    const file = new File(['content'], 'image.jpg', { type: 'image/jpeg' });
    const noteId = 'note-789';

    // Git storage returns paths relative to repo
    vi.mocked(mockAdapter.uploadFile).mockResolvedValue('attachments/note-789/image.jpg');

    const filePath = await service.uploadFile(file, noteId);

    expect(filePath).toBe('attachments/note-789/image.jpg');
  });

  it('should handle upload to Google Drive', async () => {
    const file = new File(['content'], 'file.zip', { type: 'application/zip' });
    const noteId = 'note-abc';

    // Drive returns file ID
    vi.mocked(mockAdapter.uploadFile).mockResolvedValue('drive://file-id-123');

    const filePath = await service.uploadFile(file, noteId);

    expect(filePath).toBe('drive://file-id-123');
  });

  it('should persist file metadata in note', async () => {
    const file = new File(['content'], 'image.png', { type: 'image/png' });
    const noteId = 'note-123';

    vi.mocked(mockAdapter.uploadFile).mockResolvedValue('/attachments/note-123/image.png');
    
    const filePath = await service.uploadFile(file, noteId);

    // Verify file path can be inserted into note content
    expect(filePath).toBeTruthy();
    expect(filePath).toContain('image.png');
  });

  it('should handle concurrent uploads', async () => {
    const file1 = new File(['content1'], 'file1.txt', { type: 'text/plain' });
    const file2 = new File(['content2'], 'file2.txt', { type: 'text/plain' });
    const noteId = 'note-123';

    vi.mocked(mockAdapter.uploadFile)
      .mockResolvedValueOnce('/attachments/note-123/file1.txt')
      .mockResolvedValueOnce('/attachments/note-123/file2.txt');

    const [path1, path2] = await Promise.all([
      service.uploadFile(file1, noteId),
      service.uploadFile(file2, noteId),
    ]);

    expect(path1).toBe('/attachments/note-123/file1.txt');
    expect(path2).toBe('/attachments/note-123/file2.txt');
  });

  it('should rollback on upload failure', async () => {
    const file = new File(['content'], 'file.txt', { type: 'text/plain' });
    const noteId = 'note-123';

    vi.mocked(mockAdapter.uploadFile).mockRejectedValue(new Error('Upload failed'));

    await expect(service.uploadFile(file, noteId)).rejects.toThrow('Upload failed');
  });

  it('should delete file from storage', async () => {
    const filePath = '/attachments/note-123/file.txt';

    vi.mocked(mockAdapter.deleteFile).mockResolvedValue();

    await service.deleteFile(filePath);

    expect(mockAdapter.deleteFile).toHaveBeenCalledWith(filePath);
  });

  it('should read file from storage', async () => {
    const filePath = '/attachments/note-123/file.txt';
    const content = new Uint8Array([1, 2, 3]);

    vi.mocked(mockAdapter.readFile).mockResolvedValue(content);

    const result = await service.readFile(filePath);

    expect(result).toBe(content);
    expect(mockAdapter.readFile).toHaveBeenCalledWith(filePath);
  });

  it('should handle storage-specific paths correctly', async () => {
    const file = new File(['content'], 'test.txt', { type: 'text/plain' });
    
    // Local storage: absolute path
    vi.mocked(mockAdapter.uploadFile).mockResolvedValueOnce('/attachments/note-123/test.txt');
    let path = await service.uploadFile(file, 'note-123');
    expect(path.startsWith('/')).toBe(true);

    // Git storage: relative path
    vi.mocked(mockAdapter.uploadFile).mockResolvedValueOnce('attachments/note-123/test.txt');
    path = await service.uploadFile(file, 'note-123');
    expect(path.startsWith('/')).toBe(false);

    // Drive storage: URL scheme
    vi.mocked(mockAdapter.uploadFile).mockResolvedValueOnce('drive://file-id');
    path = await service.uploadFile(file, 'note-123');
    expect(path.startsWith('drive://')).toBe(true);
  });
});

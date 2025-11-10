import type { StorageAdapter } from './StorageAdapter';
import type { Attachment } from '@/models/Attachment';
import { FileTooLargeError, InvalidFileTypeError } from './StorageErrors';
import { isAllowedType, detectMimeType } from '@/utils/mimeTypes';
import { generateTimestampedFilename, sanitizeFilename } from '@/utils/fileNaming';

/**
 * Service for handling file uploads with validation and storage
 */
export class FileUploadService {
  private readonly MAX_FILE_SIZE = 500 * 1024 * 1024; // 500 MB

  constructor(private adapter: StorageAdapter) {}

    /**
   * Upload a file to storage with validation
   * @param file - File to upload
   * @param noteId - ID of note to attach file to
   * @param options - Upload options
   * @returns Attachment object with file metadata
   */
  async uploadFile(
    file: File,
    noteId: string,
    options: { preserveOriginalName?: boolean; retryOnConflict?: boolean } = {}
  ): Promise<Attachment> {
    const { preserveOriginalName = true, retryOnConflict = false } = options;

    // Validate file size
    if (file.size > this.MAX_FILE_SIZE) {
      throw new FileTooLargeError(file.name, file.size, this.MAX_FILE_SIZE);
    }

    // Validate file type
    const mimeType = detectMimeType(file.name) || file.type;
    if (!isAllowedType(mimeType)) {
      throw new InvalidFileTypeError(file.name, mimeType);
    }

    // Sanitize and optionally add timestamp to filename
    let filename = file.name;
    if (!preserveOriginalName) {
      filename = generateTimestampedFilename(filename);
    }
    filename = sanitizeFilename(filename);

    // Create new file with sanitized name
    const sanitizedFile = new File([file], filename, { type: file.type });

    try {
      // Upload via storage adapter
      const attachment = await this.adapter.uploadFile(sanitizedFile, noteId);
      return attachment; // Return the full attachment object
    } catch (error) {
      if (retryOnConflict && error instanceof Error && error.message.includes('exists')) {
        // Retry with timestamped filename
        const timestampedFilename = generateTimestampedFilename(filename);
        const retryFile = new File([file], timestampedFilename, { type: file.type });
        const attachment = await this.adapter.uploadFile(retryFile, noteId);
        return attachment; // Return the full attachment object
      }
      throw error;
    }
  }

  /**
   * Delete a file from storage
   * @param filePath - Path to file
   */
  async deleteFile(filePath: string): Promise<void> {
    await this.adapter.deleteFile(filePath);
  }

  /**
   * Read a file from storage
   * @param filePath - Path to file
   * @returns File content as Uint8Array
   */
  async readFile(filePath: string): Promise<Uint8Array> {
    const blob = await this.adapter.readFile(filePath);
    const arrayBuffer = await blob.arrayBuffer();
    return new Uint8Array(arrayBuffer);
  }

  /**
   * Get list of allowed file types
   */
  getAllowedFileTypes(): string[] {
    return [
      'image/png',
      'image/jpeg',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'application/pdf',
      'text/plain',
      'text/markdown',
      'application/zip',
    ];
  }

  /**
   * Get maximum file size in bytes
   */
  getMaxFileSize(): number {
    return this.MAX_FILE_SIZE;
  }
}

/**
 * Options for file upload
 */
export interface UploadOptions {
  /** Preserve original filename or generate timestamped name */
  preserveOriginalName?: boolean;
  /** Retry with unique name if file already exists */
  retryOnConflict?: boolean;
}

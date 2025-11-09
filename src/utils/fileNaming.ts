/**
 * File naming utilities for attachment management
 * Handles timestamp generation, sanitization, and uniqueness
 */

/**
 * Generate a timestamped filename
 * Format: YYYYMMDD-HHMMSS-originalname.ext
 */
export function generateTimestampedFilename(filename: string): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  const timestamp = `${year}${month}${day}-${hours}${minutes}${seconds}`;

  return `${timestamp}-${filename}`;
}

/**
 * Sanitize filename by removing invalid characters and normalizing
 */
export function sanitizeFilename(filename: string): string {
  if (!filename || filename.trim() === '') {
    return 'untitled';
  }

  // Remove invalid characters: < > : " / \ | ? *
  let sanitized = filename.replace(/[<>:"/\\|?*]/g, '');

  // Replace spaces with hyphens
  sanitized = sanitized.replace(/\s+/g, '-');

  // Convert to lowercase
  sanitized = sanitized.toLowerCase();

  // Remove leading/trailing dots
  sanitized = sanitized.replace(/^\.+|\.+$/g, '');

  // If filename becomes empty after sanitization, use default
  if (!sanitized || sanitized === '') {
    return 'untitled';
  }

  // Truncate to 255 characters (filesystem limit)
  if (sanitized.length > 255) {
    const ext = extractExtension(sanitized);
    const maxNameLength = 255 - ext.length;
    sanitized = sanitized.substring(0, maxNameLength) + ext;
  }

  return sanitized;
}

/**
 * Generate unique filename by appending number if conflict exists
 */
export function generateUniqueFilename(
  filename: string,
  existingFiles: string[]
): string {
  if (!existingFiles.includes(filename)) {
    return filename;
  }

  const ext = extractExtension(filename);
  const nameWithoutExt = ext ? filename.slice(0, -ext.length) : filename;

  let counter = 1;
  let uniqueName = `${nameWithoutExt}-${counter}${ext}`;

  while (existingFiles.includes(uniqueName)) {
    counter++;
    uniqueName = `${nameWithoutExt}-${counter}${ext}`;
  }

  return uniqueName;
}

/**
 * Extract file extension including compound extensions (e.g., .tar.gz)
 */
export function extractExtension(filename: string): string {
  const parts = filename.split('.');

  // No extension
  if (parts.length === 1) {
    return '';
  }

  // Hidden file without extension (e.g., .gitignore)
  if (parts.length === 2 && parts[0] === '') {
    return '';
  }

  // Check for compound extension (.tar.gz, .tar.bz2, etc.)
  if (parts.length >= 3) {
    const lastTwo = parts.slice(-2).join('.');
    const compoundExtensions = ['tar.gz', 'tar.bz2', 'tar.xz', 'tar.z'];
    if (compoundExtensions.includes(lastTwo)) {
      return '.' + lastTwo;
    }
  }

  // Single extension
  return '.' + parts[parts.length - 1];
}

/**
 * Validate if filename is acceptable
 */
export function isValidFilename(filename: string): boolean {
  if (!filename || filename.length === 0 || filename.length > 255) {
    return false;
  }

  // Check for invalid characters
  const invalidChars = /[<>:"/\\|?*]/;
  if (invalidChars.test(filename)) {
    return false;
  }

  // Check for reserved names (Windows)
  const reservedNames = ['CON', 'PRN', 'AUX', 'NUL', 'COM1', 'COM2', 'COM3', 'COM4', 'COM5', 'COM6', 'COM7', 'COM8', 'COM9', 'LPT1', 'LPT2', 'LPT3', 'LPT4', 'LPT5', 'LPT6', 'LPT7', 'LPT8', 'LPT9'];
  const nameWithoutExt = (filename.split('.')[0] || '').toUpperCase();
  if (reservedNames.includes(nameWithoutExt) && !filename.includes('.')) {
    return false;
  }

  return true;
}

/**
 * Path utility functions for file path manipulation and validation
 */

/**
 * Sanitize a file path by removing invalid characters
 * @param path - The path to sanitize
 * @returns Sanitized path
 */
export function sanitizePath(path: string): string {
  return path
    .trim()
    .replace(/[<>:"|?*]/g, '-') // Replace invalid characters with dash
    .replace(/\\/g, '/') // Convert backslashes to forward slashes
    .replace(/\/+/g, '/') // Collapse multiple slashes
    .replace(/\/$/,  '') // Remove trailing slash
}

/**
 * Validate if a path is safe and well-formed
 * @param path - The path to validate
 * @returns True if valid, false otherwise
 */
export function validatePath(path: string): boolean {
  if (!path || path.trim() === '') {
    return false
  }

  // Check for invalid characters
  if (/[<>:"|?*]/.test(path)) {
    return false
  }

  // Check for directory traversal attempts
  if (path.includes('../') || path.includes('..\\')) {
    return false
  }

  return true
}

/**
 * Normalize a path by converting to forward slashes and removing redundant parts
 * @param path - The path to normalize
 * @returns Normalized path
 */
export function normalizePath(path: string): string {
  return path
    .replace(/\\/g, '/') // Convert backslashes
    .replace(/\/+/g, '/') // Collapse multiple slashes
    .replace(/^\.\//, '') // Remove leading ./
    .replace(/\/$/, '') // Remove trailing slash
}

/**
 * Join path segments into a single path
 * @param segments - Path segments to join
 * @returns Joined path
 */
export function joinPaths(...segments: string[]): string {
  const joined = segments
    .filter(seg => seg && seg.trim() !== '') // Remove empty segments
    .map(seg => seg.replace(/^\/+|\/+$/g, '')) // Remove leading/trailing slashes
    .join('/')

  // Preserve leading slash if first segment had one
  const hasLeadingSlash = segments[0]?.startsWith('/')
  return hasLeadingSlash ? '/' + joined : joined
}

/**
 * Extract filename from a path
 * @param path - The full path
 * @returns The filename
 */
export function getFileName(path: string): string {
  // Handle both forward and backslashes
  const normalized = path.replace(/\\/g, '/')
  const parts = normalized.split('/')
  return parts[parts.length - 1] ?? ''
}

/**
 * Extract directory from a path
 * @param path - The full path
 * @returns The directory path
 */
export function getDirectory(path: string): string {
  const normalized = path.replace(/\\/g, '/')
  const parts = normalized.split('/')
  parts.pop() // Remove filename
  return parts.join('/')
}

/**
 * Change file extension
 * @param path - The file path
 * @param newExtension - The new extension (with or without dot)
 * @returns Path with new extension
 */
export function changeExtension(path: string, newExtension: string): string {
  const ext = newExtension.startsWith('.') ? newExtension : '.' + newExtension
  const lastDot = path.lastIndexOf('.')
  
  if (lastDot === -1) {
    return path + ext
  }

  return path.substring(0, lastDot) + ext
}

/**
 * Check if path is absolute
 * @param path - The path to check
 * @returns True if absolute, false if relative
 */
export function isAbsolutePath(path: string): boolean {
  // Unix absolute paths start with /
  if (path.startsWith('/')) {
    return true
  }

  // Windows absolute paths: C:\ or C:/
  if (/^[a-zA-Z]:[/\\]/.test(path)) {
    return true
  }

  return false
}

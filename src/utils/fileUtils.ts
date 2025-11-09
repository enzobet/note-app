/**
 * File utility functions for markdown file handling and frontmatter parsing
 */

import type { Note, NoteMetadata } from '@/models'

/**
 * YAML frontmatter interface
 */
interface Frontmatter {
  id?: string
  title?: string
  created?: string
  updated?: string
  tags?: string[]
  [key: string]: unknown
}

/**
 * Parse frontmatter from markdown content
 * @param content - Markdown content with potential frontmatter
 * @returns Object with frontmatter data and content
 */
export function parseFrontmatter(content: string): {
  frontmatter: Frontmatter
  content: string
} {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n/
  const match = content.match(frontmatterRegex)

  if (!match) {
    return {
      frontmatter: {},
      content,
    }
  }

  const frontmatterText = match[1]
  const contentWithoutFrontmatter = content.slice(match[0].length)

  // Parse YAML-style frontmatter
  const frontmatter: Frontmatter = {}
  const lines = (frontmatterText ?? '').split('\n')

  for (const line of lines) {
    const colonIndex = line.indexOf(':')
    if (colonIndex === -1) continue

    const key = line.substring(0, colonIndex).trim()
    let value: string | string[] = line.substring(colonIndex + 1).trim()

    // Handle arrays (tags)
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value
        .slice(1, -1)
        .split(',')
        .map(item => item.trim())
        .filter(item => item !== '')
    }

    frontmatter[key] = value
  }

  return {
    frontmatter,
    content: contentWithoutFrontmatter,
  }
}

/**
 * Serialize frontmatter and content into markdown format
 * @param frontmatter - Frontmatter data
 * @param content - Markdown content
 * @returns Complete markdown with frontmatter
 */
export function serializeFrontmatter(frontmatter: Frontmatter, content: string): string {
  const lines: string[] = ['---']

  for (const [key, value] of Object.entries(frontmatter)) {
    if (value === undefined || value === null) continue

    if (Array.isArray(value)) {
      lines.push(`${key}: [${value.join(', ')}]`)
    } else {
      lines.push(`${key}: ${value}`)
    }
  }

  lines.push('---', '', content)
  return lines.join('\n')
}

/**
 * Convert Note to markdown file content
 * @param note - Note object
 * @returns Markdown file content with frontmatter
 */
export function noteToMarkdown(note: Note): string {
  const frontmatter: Frontmatter = {
    id: note.id,
    title: note.title,
    created: note.createdAt.toISOString(),
    updated: note.updatedAt.toISOString(),
    ...((note.tags && note.tags.length > 0) ? { tags: note.tags } : {}),
  }

  // Extract content without existing frontmatter
  const { content } = parseFrontmatter(note.content)

  return serializeFrontmatter(frontmatter, content)
}

/**
 * Convert markdown file content to Note object
 * @param content - Markdown file content
 * @param filePath - File path
 * @returns Note object
 */
export function markdownToNote(content: string, filePath: string): Note {
  const { frontmatter, content: noteContent } = parseFrontmatter(content)

  return {
    id: (frontmatter.id as string) ?? crypto.randomUUID(),
    title: (frontmatter.title as string) ?? 'Untitled',
    content: noteContent,
    createdAt: frontmatter.created ? new Date(frontmatter.created as string) : new Date(),
    updatedAt: frontmatter.updated ? new Date(frontmatter.updated as string) : new Date(),
    filePath,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
    attachments: [],
    links: [],
  }
}

/**
 * Extract note metadata without parsing full content
 * @param content - Markdown file content
 * @param filePath - File path
 * @returns Note metadata
 */
export function extractNoteMetadata(content: string, filePath: string): NoteMetadata {
  const { frontmatter } = parseFrontmatter(content)

  return {
    id: (frontmatter.id as string) ?? crypto.randomUUID(),
    title: (frontmatter.title as string) ?? 'Untitled',
    createdAt: frontmatter.created ? new Date(frontmatter.created as string) : new Date(),
    updatedAt: frontmatter.updated ? new Date(frontmatter.updated as string) : new Date(),
    filePath,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
  }
}

/**
 * Calculate file size in bytes
 * @param content - File content
 * @returns Size in bytes
 */
export function getContentSize(content: string): number {
  return new Blob([content]).size
}

/**
 * Format file size for display
 * @param bytes - Size in bytes
 * @returns Formatted string (e.g., "1.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

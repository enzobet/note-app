import remarkGfm from 'remark-gfm'
import rehypeSanitize from 'rehype-sanitize'
import type { PluggableList } from 'unified'
import { remarkWikiLink } from './plugins/remarkWikiLink'

/**
 * Remark plugins configuration for markdown parsing
 */
export const remarkPlugins: PluggableList = [
  remarkGfm, // GitHub Flavored Markdown (tables, task lists, strikethrough, etc.)
]

/**
 * Rehype plugins configuration for HTML processing
 */
export const rehypePlugins: PluggableList = [
  rehypeSanitize, // Sanitize HTML to prevent XSS attacks
]

/**
 * Wiki links plugin - handles [[Note Title]] and [[Target|Display]] syntax
 */
export const remarkWikiLinks = remarkWikiLink

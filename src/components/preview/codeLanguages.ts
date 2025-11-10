/**
 * Code Languages Configuration
 * 
 * Defines supported programming languages for syntax highlighting.
 * Maps common language aliases to their Prism language identifiers.
 */

/**
 * Supported programming languages for syntax highlighting
 */
export const SUPPORTED_LANGUAGES = [
  'javascript',
  'typescript',
  'jsx',
  'tsx',
  'python',
  'java',
  'c',
  'cpp',
  'csharp',
  'go',
  'rust',
  'ruby',
  'php',
  'swift',
  'kotlin',
  'scala',
  'r',
  'sql',
  'html',
  'css',
  'scss',
  'sass',
  'less',
  'json',
  'yaml',
  'xml',
  'markdown',
  'bash',
  'shell',
  'powershell',
  'dockerfile',
  'nginx',
  'apache',
  'graphql',
  'lua',
  'perl',
  'dart',
  'elixir',
  'haskell',
  'clojure',
  'lisp',
  'scheme',
  'ocaml',
  'fsharp',
  'erlang',
  'vim',
  'diff',
  'git',
] as const

export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number]

/**
 * Language aliases mapping
 * Maps common aliases to their canonical Prism language names
 */
export const LANGUAGE_ALIASES: Record<string, string> = {
  // JavaScript variants
  'js': 'javascript',
  'ts': 'typescript',
  'node': 'javascript',
  
  // Shell variants
  'sh': 'bash',
  'zsh': 'bash',
  'fish': 'bash',
  
  // C/C++ variants
  'c++': 'cpp',
  'cxx': 'cpp',
  
  // C# variants
  'cs': 'csharp',
  'c#': 'csharp',
  
  // Python variants
  'py': 'python',
  
  // Ruby variants
  'rb': 'ruby',
  
  // HTML/XML variants
  'htm': 'html',
  
  // YAML variants
  'yml': 'yaml',
  
  // Markdown variants
  'md': 'markdown',
  
  // Docker variants
  'docker': 'dockerfile',
  
  // Config files
  'conf': 'nginx',
  'config': 'bash',
  
  // F# variants
  'fs': 'fsharp',
  
  // Plain text (no highlighting)
  'text': 'plaintext',
  'txt': 'plaintext',
}

/**
 * Normalize language name to canonical Prism language
 * 
 * @param language - The language name or alias
 * @returns The normalized Prism language name
 */
export function normalizeLanguage(language: string): string {
  const normalized = language.toLowerCase().trim()
  return LANGUAGE_ALIASES[normalized] || normalized
}

/**
 * Check if a language is supported
 * 
 * @param language - The language name to check
 * @returns True if the language is supported
 */
export function isLanguageSupported(language: string): boolean {
  const normalized = normalizeLanguage(language)
  return SUPPORTED_LANGUAGES.includes(normalized as SupportedLanguage)
}

/**
 * Get language display name
 * Capitalizes and formats language names for display
 * 
 * @param language - The language name
 * @returns Formatted display name
 */
export function getLanguageDisplayName(language: string): string {
  const normalized = normalizeLanguage(language)
  
  // Special cases for display names
  const specialCases: Record<string, string> = {
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'jsx': 'JSX',
    'tsx': 'TSX',
    'cpp': 'C++',
    'csharp': 'C#',
    'fsharp': 'F#',
    'html': 'HTML',
    'css': 'CSS',
    'scss': 'SCSS',
    'sass': 'Sass',
    'json': 'JSON',
    'yaml': 'YAML',
    'xml': 'XML',
    'sql': 'SQL',
    'php': 'PHP',
    'graphql': 'GraphQL',
  }
  
  return specialCases[normalized] || normalized.charAt(0).toUpperCase() + normalized.slice(1)
}

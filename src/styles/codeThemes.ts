/**
 * Code Themes Configuration
 * 
 * Defines light and dark themes for syntax highlighting using Prism.
 * Themes are selected based on the application's color scheme.
 */

import { PrismTheme } from 'react-syntax-highlighter'

/**
 * Light theme for syntax highlighting
 * Based on Prism's default theme with adjustments for readability
 */
export const lightTheme: PrismTheme = {
  'code[class*="language-"]': {
    color: '#24292e',
    background: 'none',
    fontFamily: '"Fira Code", "Courier New", monospace',
    fontSize: '14px',
    textAlign: 'left',
    whiteSpace: 'pre',
    wordSpacing: 'normal',
    wordBreak: 'normal',
    wordWrap: 'normal',
    lineHeight: '1.6',
    tabSize: '4',
    hyphens: 'none',
  },
  'pre[class*="language-"]': {
    color: '#24292e',
    background: '#f6f8fa',
    fontFamily: '"Fira Code", "Courier New", monospace',
    fontSize: '14px',
    textAlign: 'left',
    whiteSpace: 'pre',
    wordSpacing: 'normal',
    wordBreak: 'normal',
    wordWrap: 'normal',
    lineHeight: '1.6',
    tabSize: '4',
    hyphens: 'none',
    padding: '1em',
    margin: '.5em 0',
    overflow: 'auto',
    borderRadius: '6px',
  },
  'comment': {
    color: '#6a737d',
    fontStyle: 'italic',
  },
  'prolog': {
    color: '#6a737d',
  },
  'doctype': {
    color: '#6a737d',
  },
  'cdata': {
    color: '#6a737d',
  },
  'punctuation': {
    color: '#24292e',
  },
  'property': {
    color: '#005cc5',
  },
  'tag': {
    color: '#22863a',
  },
  'boolean': {
    color: '#005cc5',
  },
  'number': {
    color: '#005cc5',
  },
  'constant': {
    color: '#005cc5',
  },
  'symbol': {
    color: '#005cc5',
  },
  'deleted': {
    color: '#d73a49',
  },
  'selector': {
    color: '#6f42c1',
  },
  'attr-name': {
    color: '#6f42c1',
  },
  'string': {
    color: '#032f62',
  },
  'char': {
    color: '#032f62',
  },
  'builtin': {
    color: '#005cc5',
  },
  'inserted': {
    color: '#22863a',
  },
  'operator': {
    color: '#d73a49',
  },
  'entity': {
    color: '#6f42c1',
    cursor: 'help',
  },
  'url': {
    color: '#032f62',
  },
  'atrule': {
    color: '#d73a49',
  },
  'attr-value': {
    color: '#032f62',
  },
  'keyword': {
    color: '#d73a49',
  },
  'function': {
    color: '#6f42c1',
  },
  'class-name': {
    color: '#6f42c1',
  },
  'regex': {
    color: '#032f62',
  },
  'important': {
    color: '#d73a49',
    fontWeight: 'bold',
  },
  'variable': {
    color: '#e36209',
  },
}

/**
 * Dark theme for syntax highlighting
 * Based on VS Code's Dark+ theme
 */
export const darkTheme: PrismTheme = {
  'code[class*="language-"]': {
    color: '#d4d4d4',
    background: 'none',
    fontFamily: '"Fira Code", "Courier New", monospace',
    fontSize: '14px',
    textAlign: 'left',
    whiteSpace: 'pre',
    wordSpacing: 'normal',
    wordBreak: 'normal',
    wordWrap: 'normal',
    lineHeight: '1.6',
    tabSize: '4',
    hyphens: 'none',
  },
  'pre[class*="language-"]': {
    color: '#d4d4d4',
    background: '#1e1e1e',
    fontFamily: '"Fira Code", "Courier New", monospace',
    fontSize: '14px',
    textAlign: 'left',
    whiteSpace: 'pre',
    wordSpacing: 'normal',
    wordBreak: 'normal',
    wordWrap: 'normal',
    lineHeight: '1.6',
    tabSize: '4',
    hyphens: 'none',
    padding: '1em',
    margin: '.5em 0',
    overflow: 'auto',
    borderRadius: '6px',
  },
  'comment': {
    color: '#6a9955',
    fontStyle: 'italic',
  },
  'prolog': {
    color: '#6a9955',
  },
  'doctype': {
    color: '#6a9955',
  },
  'cdata': {
    color: '#6a9955',
  },
  'punctuation': {
    color: '#d4d4d4',
  },
  'property': {
    color: '#9cdcfe',
  },
  'tag': {
    color: '#569cd6',
  },
  'boolean': {
    color: '#569cd6',
  },
  'number': {
    color: '#b5cea8',
  },
  'constant': {
    color: '#4fc1ff',
  },
  'symbol': {
    color: '#4fc1ff',
  },
  'deleted': {
    color: '#f85149',
  },
  'selector': {
    color: '#d7ba7d',
  },
  'attr-name': {
    color: '#9cdcfe',
  },
  'string': {
    color: '#ce9178',
  },
  'char': {
    color: '#ce9178',
  },
  'builtin': {
    color: '#4ec9b0',
  },
  'inserted': {
    color: '#b5cea8',
  },
  'operator': {
    color: '#d4d4d4',
  },
  'entity': {
    color: '#4ec9b0',
    cursor: 'help',
  },
  'url': {
    color: '#ce9178',
  },
  'atrule': {
    color: '#c586c0',
  },
  'attr-value': {
    color: '#ce9178',
  },
  'keyword': {
    color: '#569cd6',
  },
  'function': {
    color: '#dcdcaa',
  },
  'class-name': {
    color: '#4ec9b0',
  },
  'regex': {
    color: '#d16969',
  },
  'important': {
    color: '#569cd6',
    fontWeight: 'bold',
  },
  'variable': {
    color: '#9cdcfe',
  },
}

import React from 'react'
import { Box, Group, Text, useMantineColorScheme } from '@mantine/core'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { lightTheme, darkTheme } from '@/styles/codeThemes'
import { normalizeLanguage, getLanguageDisplayName } from './codeLanguages'
import { CopyButton } from './CopyButton'

/**
 * CodeBlock Component
 * 
 * Renders code with syntax highlighting using react-syntax-highlighter.
 * Supports multiple languages, line numbers, copy functionality, and theme switching.
 * 
 * @param code - The code content to display
 * @param language - Programming language for syntax highlighting
 * @param showLineNumbers - Whether to show line numbers
 * @param showLanguage - Whether to display language label
 * @param showCopyButton - Whether to show copy button
 * @param theme - Override theme ('light' or 'dark')
 */

interface CodeBlockProps {
  code: string
  language?: string
  showLineNumbers?: boolean
  showLanguage?: boolean
  showCopyButton?: boolean
  theme?: 'light' | 'dark'
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language,
  showLineNumbers = false,
  showLanguage = true,
  showCopyButton = true,
  theme: themeProp,
}) => {
  const { colorScheme } = useMantineColorScheme()
  const theme = themeProp || colorScheme
  const syntaxTheme = theme === 'dark' ? darkTheme : lightTheme
  const normalizedLanguage = language ? normalizeLanguage(language) : 'plaintext'

  return (
    <Box
      className="code-block"
      data-line-numbers={showLineNumbers || undefined}
      sx={(theme) => ({
        position: 'relative',
        marginTop: theme.spacing.sm,
        marginBottom: theme.spacing.sm,
        borderRadius: theme.radius.md,
        overflow: 'hidden',
        backgroundColor: theme.colorScheme === 'dark' ? '#1e1e1e' : '#f6f8fa',
      })}
    >
      {/* Header with language label and copy button */}
      {(showLanguage || showCopyButton) && (
        <Group
          position="apart"
          px="md"
          py="xs"
          sx={(theme) => ({
            borderBottom: `1px solid ${
              theme.colorScheme === 'dark' 
                ? theme.colors.dark[4] 
                : theme.colors.gray[3]
            }`,
            backgroundColor: theme.colorScheme === 'dark' 
              ? theme.colors.dark[7] 
              : theme.colors.gray[0],
          })}
        >
          {showLanguage && language && (
            <Text size="xs" color="dimmed" weight={500}>
              {getLanguageDisplayName(language)}
            </Text>
          )}
          {!showLanguage && <Box />}
          {showCopyButton && <CopyButton text={code} />}
        </Group>
      )}

      {/* Code content with syntax highlighting */}
      <Box
        sx={{
          '& > pre': {
            margin: '0 !important',
            padding: '1em !important',
            background: 'transparent !important',
          },
        }}
      >
        <SyntaxHighlighter
          language={normalizedLanguage}
          style={syntaxTheme}
          showLineNumbers={showLineNumbers}
          wrapLines
          customStyle={{
            margin: 0,
            padding: '1em',
            background: 'transparent',
            fontSize: '14px',
          }}
          codeTagProps={{
            role: 'code',
          }}
        >
          {code}
        </SyntaxHighlighter>
      </Box>
    </Box>
  )
}

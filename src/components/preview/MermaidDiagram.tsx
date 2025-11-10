import { useEffect, useRef, useState } from 'react'
import { Box, Alert, Loader, useMantineColorScheme, ActionIcon, Tooltip } from '@mantine/core'
import { IconEdit, IconCheck, IconX } from '@tabler/icons-react'
import mermaid from 'mermaid'
import { initializeMermaid, isValidMermaidCode } from '@/services/diagram/mermaidConfig'

export interface MermaidDiagramProps {
  code: string
  onEdit?: (newCode: string) => void
  showEditButton?: boolean
}

export const MermaidDiagram = ({ 
  code, 
  onEdit, 
  showEditButton = false 
}: MermaidDiagramProps) => {
  const [svg, setSvg] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editedCode, setEditedCode] = useState(code)
  const containerRef = useRef<HTMLDivElement>(null)
  const renderIdRef = useRef(0)
  const { colorScheme } = useMantineColorScheme()

  useEffect(() => {
    // Initialize Mermaid with current theme
    initializeMermaid(colorScheme === 'dark' ? 'dark' : 'light')
  }, [colorScheme])

  useEffect(() => {
    const renderDiagram = async () => {
      if (!code || code.trim().length === 0) {
        setError('No diagram code provided')
        setLoading(false)
        return
      }

      // Basic validation
      if (!isValidMermaidCode(code)) {
        setError('Invalid Mermaid diagram syntax. Diagram must start with a valid type (graph, sequenceDiagram, classDiagram, erDiagram, gantt, etc.)')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')
      setSvg('')

      try {
        // Generate unique ID for this render
        renderIdRef.current += 1
        const id = `mermaid-${renderIdRef.current}-${Date.now()}`

        // Render the diagram
        const { svg: renderedSvg } = await mermaid.render(id, code)
        
        setSvg(renderedSvg)
        setError('')
      } catch (err) {
        console.error('Mermaid rendering error:', err)
        
        let errorMessage = 'Failed to render diagram'
        
        if (err instanceof Error) {
          // Parse Mermaid error messages to be more user-friendly
          const errorStr = err.message.toLowerCase()
          
          if (errorStr.includes('parse')) {
            errorMessage = 'Diagram syntax error. Please check your diagram code.'
          } else if (errorStr.includes('lexical')) {
            errorMessage = 'Invalid diagram syntax. Please verify the diagram type and structure.'
          } else if (errorStr.includes('unexpected')) {
            errorMessage = 'Unexpected syntax in diagram. Check for missing arrows, brackets, or quotes.'
          } else {
            errorMessage = `Diagram error: ${err.message}`
          }
        }
        
        setError(errorMessage)
        setSvg('')
      } finally {
        setLoading(false)
      }
    }

    renderDiagram()
  }, [code])

  const handleEditClick = () => {
    setIsEditing(true)
    setEditedCode(code)
  }

  const handleSaveEdit = () => {
    if (onEdit) {
      onEdit(editedCode)
    }
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setEditedCode(code)
    setIsEditing(false)
  }

  if (loading) {
    return (
      <Box
        className="mermaid-loading"
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '2rem',
          minHeight: '150px',
        }}
      >
        <Loader size="md" />
      </Box>
    )
  }

  if (error) {
    return (
      <Alert
        color="red"
        title="Diagram Error"
        className="mermaid-error"
        style={{ margin: '1rem 0' }}
      >
        {error}
        {code && (
          <Box
            component="pre"
            style={{
              marginTop: '0.5rem',
              padding: '0.5rem',
              backgroundColor: 'rgba(0, 0, 0, 0.05)',
              borderRadius: '4px',
              fontSize: '0.875rem',
              overflow: 'auto',
              maxHeight: '200px',
            }}
          >
            <code>{code}</code>
          </Box>
        )}
      </Alert>
    )
  }

  if (isEditing) {
    return (
      <Box className="mermaid-editor" style={{ margin: '1rem 0' }}>
        <textarea
          value={editedCode}
          onChange={(e) => setEditedCode(e.target.value)}
          style={{
            width: '100%',
            minHeight: '200px',
            padding: '0.75rem',
            fontFamily: '"Fira Code", "Courier New", monospace',
            fontSize: '0.875rem',
            border: '1px solid var(--mantine-color-gray-4)',
            borderRadius: '4px',
            resize: 'vertical',
          }}
        />
        <Box style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <Tooltip label="Save changes">
            <ActionIcon
              variant="filled"
              color="blue"
              onClick={handleSaveEdit}
              aria-label="Save diagram edits"
            >
              <IconCheck size={18} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Cancel">
            <ActionIcon
              variant="subtle"
              color="gray"
              onClick={handleCancelEdit}
              aria-label="Cancel editing"
            >
              <IconX size={18} />
            </ActionIcon>
          </Tooltip>
        </Box>
      </Box>
    )
  }

  return (
    <Box
      ref={containerRef}
      className="mermaid-diagram"
      role="img"
      aria-label="Mermaid diagram"
      style={{
        position: 'relative',
        margin: '1rem 0',
        padding: '1rem',
        backgroundColor: colorScheme === 'dark' ? '#25262B' : '#FFFFFF',
        borderRadius: '8px',
        border: `1px solid ${colorScheme === 'dark' ? '#373A40' : '#DEE2E6'}`,
        overflow: 'auto',
      }}
    >
      {showEditButton && onEdit && (
        <Box
          style={{
            position: 'absolute',
            top: '0.5rem',
            right: '0.5rem',
            zIndex: 10,
          }}
        >
          <Tooltip label="Edit diagram">
            <ActionIcon
              variant="subtle"
              color="gray"
              onClick={handleEditClick}
              aria-label="Edit diagram code"
            >
              <IconEdit size={18} />
            </ActionIcon>
          </Tooltip>
        </Box>
      )}
      <div
        dangerouslySetInnerHTML={{ __html: svg }}
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      />
    </Box>
  )
}

export default MermaidDiagram

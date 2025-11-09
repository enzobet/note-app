import { Stack, Text, ActionIcon, Collapse, Group, Badge, ScrollArea } from '@mantine/core'
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react'
import { useState } from 'react'
import type { NoteMetadata } from '@/models'
import './BacklinksPanel.css'

export interface BacklinksPanelProps {
  backlinks: NoteMetadata[]
  onNavigate: (noteId: string) => void
}

/**
 * BacklinksPanel - Displays incoming links to the current note
 * 
 * Features:
 * - List of notes that link to current note
 * - Click to navigate to linking note
 * - Collapsible panel
 * - Sort by update time (newest first)
 * - Empty state
 */
export function BacklinksPanel({ backlinks, onNavigate }: BacklinksPanelProps) {
  const [collapsed, setCollapsed] = useState(false)
  
  // Sort backlinks by update time (newest first)
  const sortedBacklinks = [...backlinks].sort((a, b) => 
    b.updatedAt.getTime() - a.updatedAt.getTime()
  )
  
  const formatRelativeTime = (date: Date): string => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)
    
    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    
    return date.toLocaleDateString()
  }
  
  return (
    <nav className="backlinks-panel" role="navigation" aria-label="Backlinks">
      <Group justify="space-between" className="backlinks-header" onClick={() => setCollapsed(!collapsed)}>
        <Group gap="xs">
          <Text size="sm" fw={600}>
            Backlinks
          </Text>
          <Badge size="sm" variant="light" aria-label={`${backlinks.length} backlinks`}>
            {backlinks.length}
          </Badge>
        </Group>
        <ActionIcon variant="subtle" size="sm">
          {collapsed ? <IconChevronDown size={16} /> : <IconChevronUp size={16} />}
        </ActionIcon>
      </Group>
      
      <Collapse in={!collapsed}>
        <ScrollArea style={{ maxHeight: 400 }}>
          {backlinks.length === 0 ? (
            <Text size="sm" c="dimmed" className="backlinks-empty">
              No backlinks yet
            </Text>
          ) : (
            <Stack gap="xs" className="backlinks-list" role="list">
              {sortedBacklinks.map((note) => (
                <div
                  key={note.id}
                  className="backlink-item"
                  role="listitem"
                  onClick={() => onNavigate(note.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onNavigate(note.id)
                    } else if (e.key === 'ArrowDown') {
                      const next = e.currentTarget.nextElementSibling as HTMLElement
                      next?.focus()
                    } else if (e.key === 'ArrowUp') {
                      const prev = e.currentTarget.previousElementSibling as HTMLElement
                      prev?.focus()
                    }
                  }}
                  tabIndex={0}
                >
                  <Text size="sm" className="backlink-title">
                    {note.title}
                  </Text>
                  <Text size="xs" c="dimmed" className="backlink-time">
                    {formatRelativeTime(note.updatedAt)}
                  </Text>
                </div>
              ))}
            </Stack>
          )}
        </ScrollArea>
      </Collapse>
    </nav>
  )
}

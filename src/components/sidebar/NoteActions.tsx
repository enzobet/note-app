import { Button, Group } from '@mantine/core'
import { IconPlus, IconTrash } from '@tabler/icons-react'

interface NoteActionsProps {
  onNewNote: () => void
  onDeleteNote?: () => void
  hasSelectedNote?: boolean
}

/**
 * NoteActions component for note management actions
 */
export function NoteActions({ onNewNote, onDeleteNote, hasSelectedNote = false }: NoteActionsProps) {
  return (
    <Group gap="sm">
      <Button
        leftSection={<IconPlus size={18} />}
        onClick={onNewNote}
        variant="filled"
        size="sm"
      >
        New Note
      </Button>
      
      {onDeleteNote && hasSelectedNote && (
        <Button
          leftSection={<IconTrash size={18} />}
          onClick={onDeleteNote}
          variant="light"
          color="red"
          size="sm"
        >
          Delete
        </Button>
      )}
    </Group>
  )
}

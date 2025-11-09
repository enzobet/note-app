import { useState, useEffect } from 'react'
import { TextInput, Stack, Group, Title } from '@mantine/core'
import { MarkdownEditor } from './MarkdownEditor'
import { SaveIndicator } from './SaveIndicator'
import { useAutosave } from '@/hooks/useAutosave'
import { useNotes } from '@/hooks/useNotes'
import type { Note } from '@/models'

interface NoteEditorProps {
  note?: Note
}

/**
 * NoteEditor container component for editing notes
 */
export function NoteEditor({ note }: NoteEditorProps) {
  const { createNote, updateNote, error } = useNotes()
  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [currentNote, setCurrentNote] = useState<Note | null>(note ?? null)
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('unsaved')

  // Update local state when note prop changes
  useEffect(() => {
    if (note) {
      setTitle(note.title)
      setContent(note.content)
      setCurrentNote(note)
      setSaveStatus('saved')
    }
  }, [note])

  // Save function for autosave
  const handleSave = async () => {
    try {
      setSaveStatus('saving')

      if (currentNote) {
        // Update existing note
        await updateNote({
          ...currentNote,
          title,
          content,
          updatedAt: new Date(),
        })
      } else {
        // Create new note
        const newNote = await createNote(title || 'Untitled', content)
        setCurrentNote(newNote)
      }

      setSaveStatus('saved')
    } catch (err) {
      console.error('Save failed:', err)
      setSaveStatus('error')
    }
  }

  // Autosave hook
  const { trigger: triggerAutosave, saveNow, isSaving } = useAutosave(
    handleSave,
    2000 // 2-second delay
  )

  // Trigger autosave when content or title changes
  useEffect(() => {
    if (title || content) {
      setSaveStatus('unsaved')
      triggerAutosave(null) // We don't pass data, we use the closure
    }
  }, [title, content, triggerAutosave])

  // Manual save handler
  const handleManualSave = () => {
    void saveNow(null)
  }

  return (
    <Stack gap="md" style={{ padding: '1rem', maxWidth: '900px', margin: '0 auto' }}>
      <Group justify="space-between" align="center">
        <Title order={3}>
          {currentNote ? 'Edit Note' : 'New Note'}
        </Title>
        <SaveIndicator 
          status={isSaving ? 'saving' : saveStatus}
          {...(saveStatus === 'error' && error?.message ? { errorMessage: error.message } : {})}
        />
      </Group>

      <TextInput
        label="Title"
        placeholder="Enter note title..."
        value={title}
        onChange={(e) => setTitle(e.currentTarget.value)}
        size="lg"
        styles={{
          input: {
            fontWeight: 600,
          },
        }}
        aria-label="Note title"
      />

      <MarkdownEditor
        value={content}
        onChange={setContent}
        onSave={handleManualSave}
        placeholder="Start writing your note in markdown..."
      />

      {error && (
        <div style={{ color: 'red', fontSize: '0.875rem' }}>
          Error: {error.message}
        </div>
      )}
    </Stack>
  )
}

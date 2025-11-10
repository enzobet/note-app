import { useState, useEffect } from 'react'
import { TextInput, Stack, Group, Title, Button } from '@mantine/core'
import { IconPaperclip } from '@tabler/icons-react'
import { MarkdownEditor } from './MarkdownEditor'
import { SaveIndicator } from './SaveIndicator'
import { FileUpload } from './FileUpload'
import { useAutosave } from '@/hooks/useAutosave'
import { useNotes } from '@/hooks/useNotes'
import { FileUploadService } from '@/services/storage/FileUploadService'
import { isImageType } from '@/utils/mimeTypes'
import type { Note } from '@/models'

interface NoteEditorProps {
  note?: Note
}

/**
 * NoteEditor container component for editing notes
 */
export function NoteEditor({ note }: NoteEditorProps) {
  const { createNote, updateNote, error, storageAdapter } = useNotes()
  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [currentNote, setCurrentNote] = useState<Note | null>(note ?? null)
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('unsaved')
  const [showFileUpload, setShowFileUpload] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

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

  // File upload handler
  const handleFileUpload = async (file: File) => {
    if (!storageAdapter) {
      setUploadError('No storage adapter available')
      return
    }

    if (!currentNote) {
      setUploadError('Please save the note before uploading files')
      return
    }

    try {
      setUploadError(null)
      const fileUploadService = new FileUploadService(storageAdapter)
      const attachment = await fileUploadService.uploadFile(file, currentNote.id)

      // Insert markdown based on file type
      const fileName = attachment.fileName
      const fileType = attachment.mimeType
      const filePath = attachment.filePath
      let markdownInsert = ''

      if (isImageType(fileType)) {
        // Insert image markdown: ![alt text](path)
        markdownInsert = `![${fileName}](${filePath})`
      } else {
        // Insert link markdown: [filename](path)
        markdownInsert = `[${fileName}](${filePath})`
      }

      // Insert at the end of content with newlines
      const newContent = content ? `${content}\n\n${markdownInsert}\n` : `${markdownInsert}\n`
      setContent(newContent)

      // Update note's attachments array
      const updatedNote = {
        ...currentNote,
        content: newContent,
        attachments: [...(currentNote.attachments || []), attachment],
        updatedAt: new Date(),
      }
      setCurrentNote(updatedNote)
      await updateNote(updatedNote)

      setShowFileUpload(false)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed')
    }
  }

  const handleUploadError = (err: Error) => {
    setUploadError(err.message)
  }

  return (
    <Stack gap="md" style={{ padding: '1rem', maxWidth: '900px', margin: '0 auto' }}>
      <Group justify="space-between" align="center">
        <Title order={3}>
          {currentNote ? 'Edit Note' : 'New Note'}
        </Title>
        <Group gap="sm">
          <Button
            variant="subtle"
            leftSection={<IconPaperclip size={16} />}
            onClick={() => setShowFileUpload(!showFileUpload)}
            disabled={!currentNote}
            size="sm"
          >
            Attach File
          </Button>
          <SaveIndicator 
            status={isSaving ? 'saving' : saveStatus}
            {...(saveStatus === 'error' && error?.message ? { errorMessage: error.message } : {})}
          />
        </Group>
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

      {/* File Upload Section */}
      {showFileUpload && (
        <FileUpload
          onUpload={handleFileUpload}
          onError={handleUploadError}
          maxSize={500 * 1024 * 1024} // 500MB
        />
      )}

      {uploadError && (
        <div style={{ color: 'var(--mantine-color-red-6)', fontSize: '0.875rem' }}>
          Upload Error: {uploadError}
        </div>
      )}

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

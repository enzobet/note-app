import { Modal, TextInput, Button, Stack, Text } from '@mantine/core';
import { useState, useEffect } from 'react';

export interface CreateNoteDialogProps {
  opened: boolean;
  onClose: () => void;
  targetTitle?: string;
  onCreateNote: (title: string) => Promise<void>;
}

/**
 * Dialog for creating a new note when clicking a broken wiki link
 * Pre-populates the title field with the link target
 */
export function CreateNoteDialog({
  opened,
  onClose,
  targetTitle = '',
  onCreateNote,
}: CreateNoteDialogProps) {
  const [title, setTitle] = useState(targetTitle);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Update title when targetTitle changes
  useEffect(() => {
    if (opened && targetTitle) {
      setTitle(targetTitle);
    }
  }, [opened, targetTitle]);

  const handleCreate = async () => {
    if (!title.trim()) {
      setError('Title cannot be empty');
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      await onCreateNote(title.trim());
      setTitle('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create note');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCancel = () => {
    setTitle('');
    setError(null);
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleCreate();
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={handleCancel}
      title="Create New Note"
      centered
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          The note "{targetTitle}" doesn't exist yet. Would you like to create it?
        </Text>

        <TextInput
          label="Note Title"
          placeholder="Enter note title"
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
          error={error}
          disabled={isCreating}
          data-autofocus
          required
        />

        <Stack gap="xs" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Button
            variant="subtle"
            onClick={handleCancel}
            disabled={isCreating}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            loading={isCreating}
            disabled={!title.trim()}
          >
            Create Note
          </Button>
        </Stack>
      </Stack>
    </Modal>
  );
}

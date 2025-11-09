import { Stack, TextInput, Button } from '@mantine/core'
import type { LocalConfig as LocalConfigType } from '@/services/storage/StorageAdapter'

interface LocalConfigProps {
  config: Partial<LocalConfigType>
  onChange: (config: Partial<LocalConfigType>) => void
}

/**
 * LocalConfig Component
 * 
 * Configuration form for local filesystem storage.
 */
export function LocalConfig({ config, onChange }: LocalConfigProps) {
  const handleDirectorySelect = async () => {
    try {
      // @ts-expect-error - File System Access API not fully typed
      const directoryHandle = await window.showDirectoryPicker({
        mode: 'readwrite',
        startIn: 'documents',
      })
      
      onChange({
        ...config,
        basePath: directoryHandle.name,
      })
    } catch (error) {
      // User cancelled or error occurred
      console.error('Failed to select directory:', error)
    }
  }

  return (
    <Stack gap="md">
      <TextInput
        label="Notes Directory"
        description="Local directory where notes will be stored"
        value={config.basePath || ''}
        readOnly
        placeholder="Click 'Select Directory' to choose a folder"
      />
      
      <Button onClick={handleDirectorySelect}>
        Select Directory
      </Button>
      
      <TextInput
        label="Attachments Folder"
        description="Subfolder for file attachments (relative to notes directory)"
        value={config.attachmentsPath || 'attachments'}
        onChange={(e) => onChange({ ...config, attachmentsPath: e.target.value })}
        placeholder="attachments"
      />
    </Stack>
  )
}

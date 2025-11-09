import { Select, Stack, Title } from '@mantine/core'
import { StorageType } from '@/models/StorageBackend'
import { LocalConfig } from './LocalConfig'
import { GitConfig } from './GitConfig'
import { DriveConfig } from './DriveConfig'

interface StorageSettingsProps {
  selectedBackend: StorageType
  onBackendChange: (backend: StorageType) => void
  onConfigChange: (config: any) => void
  currentConfig: any
}

/**
 * StorageSettings Component
 * 
 * Allows users to select and configure storage backends.
 */
export function StorageSettings({
  selectedBackend,
  onBackendChange,
  onConfigChange,
  currentConfig,
}: StorageSettingsProps) {
  const backendOptions = [
    { value: StorageType.Local.toString(), label: 'Local Filesystem' },
    { value: StorageType.Git.toString(), label: 'Git Repository' },
    { value: StorageType.GoogleDrive.toString(), label: 'Google Drive' },
  ]

  const handleBackendChange = (value: string | null) => {
    if (value) {
      const backendType = value as 'local' | 'git' | 'drive'
      onBackendChange(StorageType[backendType === 'local' ? 'Local' : backendType === 'git' ? 'Git' : 'GoogleDrive'])
    }
  }

  const renderConfigForm = () => {
    switch (selectedBackend) {
      case StorageType.Local:
        return <LocalConfig config={currentConfig} onChange={onConfigChange} />
      case StorageType.Git:
        return <GitConfig config={currentConfig} onChange={onConfigChange} />
      case StorageType.GoogleDrive:
        return <DriveConfig config={currentConfig} onChange={onConfigChange} />
      default:
        return null
    }
  }

  return (
    <Stack gap="md">
      <Title order={3}>Storage Backend</Title>
      
      <Select
        label="Storage Type"
        description="Choose where to store your notes"
        value={selectedBackend.toString()}
        onChange={handleBackendChange}
        data={backendOptions}
        required
      />

      {renderConfigForm()}
    </Stack>
  )
}

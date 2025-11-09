import { Stack, TextInput, Button, Switch, Alert } from '@mantine/core'
import { IconAlertCircle } from '@tabler/icons-react'
import type { GoogleDriveConfig as GoogleDriveConfigType } from '@/services/storage/StorageAdapter'

interface DriveConfigProps {
  config: Partial<GoogleDriveConfigType>
  onChange: (config: Partial<GoogleDriveConfigType>) => void
}

/**
 * DriveConfig Component
 * 
 * Configuration form for Google Drive storage.
 */
export function DriveConfig({ config, onChange }: DriveConfigProps) {
  const handleGoogleAuth = async () => {
    try {
      // In a real implementation, this would trigger OAuth2 flow
      // For now, show placeholder
      alert('Google OAuth2 authentication would be triggered here')
      
      // Example of what would happen:
      // 1. Open OAuth2 authorization URL
      // 2. User grants permissions
      // 3. Receive authorization code
      // 4. Exchange for access token and refresh token
      // 5. Update config with tokens
    } catch (error) {
      console.error('Failed to authenticate with Google:', error)
    }
  }

  const isAuthenticated = !!(config.accessToken && config.refreshToken)

  return (
    <Stack gap="md">
      {!isAuthenticated && (
        <Alert icon={<IconAlertCircle size={16} />} title="Authentication Required" color="blue">
          Click &quot;Connect Google Account&quot; to authenticate with Google Drive
        </Alert>
      )}
      
      <Button 
        onClick={handleGoogleAuth}
        variant={isAuthenticated ? 'light' : 'filled'}
      >
        {isAuthenticated ? 'Re-authenticate' : 'Connect Google Account'}
      </Button>
      
      {isAuthenticated && (
        <Alert icon={<IconAlertCircle size={16} />} title="Connected" color="green">
          Your Google Drive account is connected
        </Alert>
      )}
      
      <TextInput
        label="Google Drive Folder ID"
        description="ID of the folder where notes will be stored"
        value={config.folderId || ''}
        onChange={(e) => onChange({ ...config, folderId: e.target.value })}
        placeholder="1A2B3C4D5E6F7G8H9I0J"
        required
        disabled={!isAuthenticated}
      />
      
      <TextInput
        label="Attachments Folder"
        description="Subfolder name for file attachments"
        value={config.attachmentsPath || 'attachments'}
        onChange={(e) => onChange({ ...config, attachmentsPath: e.target.value })}
        placeholder="attachments"
        disabled={!isAuthenticated}
      />
      
      <Switch
        label="Enable Offline Mode"
        description="Queue changes when offline and sync when back online"
        checked={config.offlineMode ?? true}
        onChange={(e) => onChange({ ...config, offlineMode: e.currentTarget.checked })}
        disabled={!isAuthenticated}
      />
    </Stack>
  )
}

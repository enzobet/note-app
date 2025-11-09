import { Stack, TextInput, Switch, Textarea } from '@mantine/core'
import type { GitConfig as GitConfigType } from '@/services/storage/StorageAdapter'

interface GitConfigProps {
  config: Partial<GitConfigType>
  onChange: (config: Partial<GitConfigType>) => void
}

/**
 * GitConfig Component
 * 
 * Configuration form for Git repository storage.
 */
export function GitConfig({ config, onChange }: GitConfigProps) {
  return (
    <Stack gap="md">
      <TextInput
        label="Repository Path"
        description="Path to your local git repository"
        value={config.basePath || ''}
        onChange={(e) => onChange({ ...config, basePath: e.target.value })}
        placeholder="/path/to/notes"
        required
      />
      
      <TextInput
        label="Branch"
        description="Git branch to use for notes"
        value={config.branch || 'main'}
        onChange={(e) => onChange({ ...config, branch: e.target.value })}
        placeholder="main"
      />
      
      <TextInput
        label="Remote URL (Optional)"
        description="URL of remote repository for sync"
        value={config.remoteUrl || ''}
        onChange={(e) => onChange({ ...config, remoteUrl: e.target.value })}
        placeholder="https://github.com/user/notes.git"
      />
      
      <TextInput
        label="Git Username"
        description="Your name for commit authorship"
        value={config.username || ''}
        onChange={(e) => onChange({ ...config, username: e.target.value })}
        placeholder="John Doe"
      />
      
      <TextInput
        label="Git Email"
        description="Your email for commit authorship"
        value={config.email || ''}
        onChange={(e) => onChange({ ...config, email: e.target.value })}
        placeholder="john@example.com"
        type="email"
      />
      
      <Switch
        label="Auto-commit on save"
        description="Automatically create git commits when saving notes"
        checked={config.autoCommit ?? true}
        onChange={(e) => onChange({ ...config, autoCommit: e.currentTarget.checked })}
      />
      
      <Switch
        label="Auto-push after commit"
        description="Automatically push commits to remote (requires remote URL)"
        checked={config.autoPush ?? false}
        onChange={(e) => onChange({ ...config, autoPush: e.currentTarget.checked })}
        disabled={!config.remoteUrl}
      />
      
      <Textarea
        label="Commit Message Template"
        description="Template for commit messages. Use {noteTitle} as placeholder"
        value={config.commitMessageTemplate || 'Update {noteTitle}'}
        onChange={(e) => onChange({ ...config, commitMessageTemplate: e.target.value })}
        placeholder="Update {noteTitle}"
        minRows={2}
      />
      
      <TextInput
        label="Attachments Folder"
        description="Subfolder for file attachments"
        value={config.attachmentsPath || 'attachments'}
        onChange={(e) => onChange({ ...config, attachmentsPath: e.target.value })}
        placeholder="attachments"
      />
    </Stack>
  )
}

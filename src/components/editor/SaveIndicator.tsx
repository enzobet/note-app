import { Badge, Loader } from '@mantine/core'

interface SaveIndicatorProps {
  status: 'saved' | 'saving' | 'unsaved' | 'error'
  errorMessage?: string
}

/**
 * SaveIndicator component for showing save status
 */
export function SaveIndicator({ status, errorMessage }: SaveIndicatorProps) {
  if (status === 'saving') {
    return (
      <Badge color="blue" variant="light" leftSection={<Loader size="xs" />}>
        Saving...
      </Badge>
    )
  }

  if (status === 'saved') {
    return (
      <Badge color="green" variant="light">
        Saved
      </Badge>
    )
  }

  if (status === 'error') {
    return (
      <Badge color="red" variant="light" title={errorMessage}>
        Error
      </Badge>
    )
  }

  return (
    <Badge color="gray" variant="light">
      Unsaved
    </Badge>
  )
}

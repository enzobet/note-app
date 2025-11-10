import { Anchor, Group, Text, ActionIcon, Box } from '@mantine/core';
import {
  IconFile,
  IconFileTypePdf,
  IconFileZip,
  IconFileText,
  IconTrash,
} from '@tabler/icons-react';

export interface AttachmentLinkProps {
  href: string;
  filename: string;
  size?: number;
  mimeType?: string;
  download?: boolean;
  external?: boolean;
  onDownload?: () => void;
  onDelete?: () => void;
}

function getFileIcon(filename: string, mimeType?: string) {
  const ext = filename.split('.').pop()?.toLowerCase();
  const type = mimeType?.toLowerCase();

  if (ext === 'pdf' || type === 'application/pdf') {
    return <IconFileTypePdf size={20} data-testid="pdf-icon" />;
  }
  if (ext === 'zip' || ext === 'gz' || ext === 'tar' || type?.includes('zip') || type?.includes('compressed')) {
    return <IconFileZip size={20} data-testid="zip-icon" />;
  }
  if (ext === 'txt' || ext === 'md' || type?.includes('text')) {
    return <IconFileText size={20} data-testid="text-icon" />;
  }
  return <IconFile size={20} data-testid="file-icon" />;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function getMimeTypeLabel(mimeType: string): string {
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('zip')) return 'ZIP';
  if (mimeType.includes('text')) return 'Text';
  if (mimeType.includes('image')) return 'Image';
  return mimeType.split('/')[1]?.toUpperCase() || 'File';
}

export function AttachmentLink({
  href,
  filename,
  size,
  mimeType,
  download = false,
  external = false,
  onDownload,
  onDelete,
}: AttachmentLinkProps) {
  const handleClick = (e: React.MouseEvent) => {
    if (onDownload) {
      e.preventDefault();
      onDownload();
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDelete?.();
  };

  return (
    <Box
      style={{
        border: '1px solid var(--mantine-color-gray-3)',
        borderRadius: 'var(--mantine-radius-sm)',
        padding: 'var(--mantine-spacing-xs) var(--mantine-spacing-sm)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--mantine-spacing-xs)',
      }}
    >
      <Group gap="xs" wrap="nowrap" style={{ flex: 1 }}>
        {getFileIcon(filename, mimeType)}
        
        <Anchor
          href={href}
          onClick={handleClick}
          download={download ? filename : undefined}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          size="sm"
          style={{ wordBreak: 'break-all' }}
        >
          {filename}
        </Anchor>

        {size !== undefined && (
          <Text size="xs" c="dimmed">
            {formatFileSize(size)}
          </Text>
        )}

        {mimeType && (
          <Text size="xs" c="dimmed" style={{ textTransform: 'uppercase' }}>
            {getMimeTypeLabel(mimeType)}
          </Text>
        )}

        {onDelete && (
          <ActionIcon
            size="sm"
            variant="subtle"
            color="red"
            onClick={handleDelete}
            aria-label="Delete attachment"
          >
            <IconTrash size={16} />
          </ActionIcon>
        )}
      </Group>
    </Box>
  );
}

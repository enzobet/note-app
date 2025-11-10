import { useState } from 'react';
import { Box, Image, Text, Loader, Stack } from '@mantine/core';
import { IconPhoto } from '@tabler/icons-react';

export interface ImagePreviewProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: boolean;
  onError?: () => void;
  onClick?: () => void;
  zoomable?: boolean;
  caption?: string;
  lazy?: boolean;
}

export function ImagePreview({
  src,
  alt,
  width,
  height,
  loading: initialLoading = false,
  onError,
  onClick,
  zoomable = false,
  caption,
  lazy = false,
}: ImagePreviewProps) {
  const [isLoading, setIsLoading] = useState(initialLoading);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    onError?.();
  };

  const handleClick = () => {
    if (zoomable || onClick) {
      onClick?.();
    }
  };

  if (isLoading) {
    return (
      <Box
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: height || 200,
          backgroundColor: 'var(--mantine-color-gray-1)',
          borderRadius: 'var(--mantine-radius-sm)',
        }}
      >
        <Stack align="center" gap="xs">
          <Loader size="sm" />
          <Text size="sm" c="dimmed">
            Loading...
          </Text>
        </Stack>
      </Box>
    );
  }

  if (hasError) {
    return (
      <Box
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: height || 200,
          backgroundColor: 'var(--mantine-color-gray-1)',
          borderRadius: 'var(--mantine-radius-sm)',
          padding: 'var(--mantine-spacing-md)',
        }}
      >
        <Stack align="center" gap="xs">
          <IconPhoto size={32} style={{ opacity: 0.5 }} />
          <Text size="sm" c="dimmed">
            Failed to load image
          </Text>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        onLoad={handleLoad}
        onError={handleError}
        onClick={handleClick}
        loading={lazy ? 'lazy' : undefined}
        style={{
          cursor: zoomable || onClick ? 'pointer' : 'default',
          borderRadius: 'var(--mantine-radius-sm)',
        }}
      />
      {caption && (
        <Text size="sm" c="dimmed" ta="center" mt="xs">
          {caption}
        </Text>
      )}
    </Box>
  );
}

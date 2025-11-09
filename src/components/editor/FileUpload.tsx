import { useState, useRef, useCallback } from 'react';
import { Button, Group, Text, Stack, CloseButton, Image, Box } from '@mantine/core';
import { IconUpload, IconFile } from '@tabler/icons-react';

export interface FileUploadProps {
  onUpload: (file: File, options?: { onCancel?: () => void }) => Promise<void> | void;
  onError: (error: Error) => void;
  maxSize?: number; // in bytes
  accept?: string[]; // MIME types or extensions
  multiple?: boolean;
  showProgress?: boolean;
  showPreview?: boolean;
  cancellable?: boolean;
}

interface UploadingFile {
  file: File;
  preview: string | undefined;
  progress: number;
  cancel?: () => void;
}

export function FileUpload({
  onUpload,
  onError,
  maxSize = 500 * 1024 * 1024, // 500MB default
  accept,
  multiple = false,
  showProgress = false,
  showPreview = false,
  cancellable = false,
}: FileUploadProps) {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): boolean => {
    // Check file size
    if (file.size > maxSize) {
      onError(new Error(`File "${file.name}" is too large. Maximum size is ${formatBytes(maxSize)}.`));
      return false;
    }

    // Check file type if accept is specified
    if (accept && accept.length > 0) {
      const fileType = file.type;
      const isAccepted = accept.some(acceptType => {
        if (acceptType.endsWith('/*')) {
          // Handle wildcard types like "image/*"
          const category = acceptType.split('/')[0];
          return fileType.startsWith(category + '/');
        }
        return fileType === acceptType;
      });

      if (!isAccepted) {
        onError(new Error(`File "${file.name}" has invalid file type. Allowed types: ${accept.join(', ')}`));
        return false;
      }
    }

    return true;
  }, [maxSize, accept, onError]);

  const createPreview = useCallback((file: File): Promise<string | undefined> => {
    return new Promise((resolve) => {
      if (!showPreview || !file.type.startsWith('image/')) {
        resolve(undefined);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = () => {
        resolve(undefined);
      };
      reader.readAsDataURL(file);
    });
  }, [showPreview]);

  const handleFiles = useCallback(async (files: File[]) => {
    for (const file of files) {
      if (!validateFile(file)) {
        continue;
      }

      // Create preview if needed
      const preview = await createPreview(file);

      // Add to uploading state
      const uploadingFile: UploadingFile = {
        file,
        preview,
        progress: 0,
      };

      setUploadingFiles(prev => [...prev, uploadingFile]);

      // Handle upload
      try {
        let cancelled = false;
        const cancelHandler = () => {
          cancelled = true;
        };

        if (cancellable) {
          uploadingFile.cancel = cancelHandler;
        }

        // Update progress to show uploading
        setUploadingFiles(prev =>
          prev.map(f => f.file === file ? { ...f, progress: 50 } : f)
        );

        // Call onUpload with or without cancel option based on cancellable prop
        if (cancellable) {
          await onUpload(file, { onCancel: cancelHandler });
        } else {
          await onUpload(file);
        }

        if (!cancelled) {
          // Complete
          setUploadingFiles(prev =>
            prev.map(f => f.file === file ? { ...f, progress: 100 } : f)
          );

          // Remove from list after a short delay
          setTimeout(() => {
            setUploadingFiles(prev => prev.filter(f => f.file !== file));
          }, 1000);
        }
      } catch (error) {
        onError(error instanceof Error ? error : new Error('Upload failed'));
        setUploadingFiles(prev => prev.filter(f => f.file !== file));
      }
    }
  }, [validateFile, createPreview, onUpload, onError, cancellable]);

  const handleFileInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      handleFiles(files);
    }
    // Reset input value to allow uploading the same file again
    event.target.value = '';
  }, [handleFiles]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
  }, []);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);

    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) {
      handleFiles(files);
    }
  }, [handleFiles]);

  const handleCancelUpload = useCallback((file: File) => {
    const uploadingFile = uploadingFiles.find(f => f.file === file);
    if (uploadingFile?.cancel) {
      uploadingFile.cancel();
    }
    setUploadingFiles(prev => prev.filter(f => f.file !== file));
  }, [uploadingFiles]);

  return (
    <Stack gap="sm">
      <Box
        data-active={dragActive}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragActive ? 'var(--mantine-color-blue-6)' : 'var(--mantine-color-gray-4)'}`,
          borderRadius: 'var(--mantine-radius-md)',
          padding: 'var(--mantine-spacing-xl)',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'border-color 0.2s',
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <Stack align="center" gap="xs">
          <IconUpload size={32} style={{ opacity: 0.5 }} />
          <Text size="sm" c="dimmed">
            Drag and drop files here, or click to select
          </Text>
          <Button leftSection={<IconFile size={16} />} size="sm">
            Upload File
          </Button>
        </Stack>
      </Box>

      <input
        ref={fileInputRef}
        type="file"
        multiple={multiple}
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
        aria-label="Upload file"
      />

      {/* Show uploading files */}
      {uploadingFiles.map(({ file, preview, progress, cancel }) => (
        <Box
          key={file.name}
          style={{
            border: '1px solid var(--mantine-color-gray-3)',
            borderRadius: 'var(--mantine-radius-sm)',
            padding: 'var(--mantine-spacing-sm)',
          }}
        >
          <Group justify="space-between" wrap="nowrap">
            <Group gap="sm" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
              {preview && (
                <Image
                  src={preview}
                  alt={file.name}
                  h={40}
                  w={40}
                  fit="cover"
                  radius="sm"
                />
              )}
              <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
                <Text size="sm" truncate>
                  {file.name}
                </Text>
                <Text size="xs" c="dimmed">
                  {formatBytes(file.size)}
                  {progress < 100 && ' • Uploading...'}
                </Text>
                {showProgress && progress < 100 && (
                  <Box
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    style={{
                      width: '100%',
                      height: '4px',
                      backgroundColor: 'var(--mantine-color-gray-3)',
                      borderRadius: '2px',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      style={{
                        width: `${progress}%`,
                        height: '100%',
                        backgroundColor: 'var(--mantine-color-blue-6)',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </Box>
                )}
              </Stack>
            </Group>
            {cancellable && cancel && progress < 100 && (
              <CloseButton
                size="sm"
                aria-label="Cancel"
                onClick={() => handleCancelUpload(file)}
              />
            )}
          </Group>
        </Box>
      ))}
    </Stack>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

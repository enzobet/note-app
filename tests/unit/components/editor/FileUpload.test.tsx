import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { FileUpload } from '@/components/editor/FileUpload';

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

describe('FileUpload', () => {
  const mockOnUpload = vi.fn();
  const mockOnError = vi.fn();

  beforeEach(() => {
    mockOnUpload.mockClear();
    mockOnError.mockClear();
  });

  afterEach(async () => {
    cleanup();
    // Wait for any pending async operations to complete
    await new Promise(resolve => setTimeout(resolve, 100));
  });

  it('should render upload button', () => {
    render(
      <FileUpload onUpload={mockOnUpload} onError={mockOnError} />,
      { wrapper: Wrapper }
    );

    expect(screen.getByText(/upload file/i)).toBeInTheDocument();
  });

  it('should accept file via input', async () => {
    const user = userEvent.setup();
    render(
      <FileUpload onUpload={mockOnUpload} onError={mockOnError} />,
      { wrapper: Wrapper }
    );

    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/upload file/i) as HTMLInputElement;

    await user.upload(input, file);

    await waitFor(() => {
      expect(mockOnUpload).toHaveBeenCalledWith(file);
    });
  });

  it('should show error for files exceeding size limit', async () => {
    const user = userEvent.setup();
    render(
      <FileUpload
        onUpload={mockOnUpload}
        onError={mockOnError}
        maxSize={10 * 1024} // 10KB limit
      />,
      { wrapper: Wrapper }
    );

    const largeFile = new File(['x'.repeat(20 * 1024)], 'large.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/upload file/i) as HTMLInputElement;

    await user.upload(input, largeFile);

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('too large'),
        })
      );
    });
    expect(mockOnUpload).not.toHaveBeenCalled();
  });

  it('should show error for invalid file types', async () => {
    const user = userEvent.setup();
    render(
      <FileUpload
        onUpload={mockOnUpload}
        onError={mockOnError}
        accept={['image/*']}
      />,
      { wrapper: Wrapper }
    );

    const textFile = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/upload file/i) as HTMLInputElement;

    await user.upload(input, textFile);

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('file type'),
        })
      );
    });
  });

  it('should support drag and drop', async () => {
    render(
      <FileUpload onUpload={mockOnUpload} onError={mockOnError} />,
      { wrapper: Wrapper }
    );

    const dropzone = screen.getByText(/drag and drop/i).closest('div');
    expect(dropzone).toBeInTheDocument();

    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const dataTransfer = {
      files: [file],
      items: [
        {
          kind: 'file',
          type: file.type,
          getAsFile: () => file,
        },
      ],
      types: ['Files'],
    };

    // Simulate drop event
    const dropEvent = new Event('drop', { bubbles: true });
    Object.defineProperty(dropEvent, 'dataTransfer', { value: dataTransfer });
    
    dropzone?.dispatchEvent(dropEvent);

    await waitFor(() => {
      expect(mockOnUpload).toHaveBeenCalledWith(file);
    });
  });

  it('should show uploading state', async () => {
    const user = userEvent.setup();
    render(
      <FileUpload
        onUpload={async (file) => {
          await new Promise(resolve => setTimeout(resolve, 100));
          mockOnUpload(file);
        }}
        onError={mockOnError}
      />,
      { wrapper: Wrapper }
    );

    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/upload file/i) as HTMLInputElement;

    await user.upload(input, file);

    expect(screen.getByText(/uploading/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(mockOnUpload).toHaveBeenCalled();
    });
  });

  it('should show progress indicator during upload', async () => {
    const user = userEvent.setup();
    render(
      <FileUpload
        onUpload={async (file) => {
          await new Promise(resolve => setTimeout(resolve, 100));
          mockOnUpload(file);
        }}
        onError={mockOnError}
        showProgress
      />,
      { wrapper: Wrapper }
    );

    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/upload file/i) as HTMLInputElement;

    await user.upload(input, file);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    await waitFor(() => {
      expect(mockOnUpload).toHaveBeenCalled();
    });
  });

  it('should allow multiple file uploads', async () => {
    const user = userEvent.setup();
    render(
      <FileUpload onUpload={mockOnUpload} onError={mockOnError} multiple />,
      { wrapper: Wrapper }
    );

    const file1 = new File(['test1'], 'test1.txt', { type: 'text/plain' });
    const file2 = new File(['test2'], 'test2.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/upload file/i) as HTMLInputElement;

    await user.upload(input, [file1, file2]);

    await waitFor(() => {
      expect(mockOnUpload).toHaveBeenCalledTimes(2);
      expect(mockOnUpload).toHaveBeenCalledWith(file1);
      expect(mockOnUpload).toHaveBeenCalledWith(file2);
    });
  });

  it('should show file preview for images', async () => {
    const user = userEvent.setup();
    render(
      <FileUpload onUpload={mockOnUpload} onError={mockOnError} showPreview />,
      { wrapper: Wrapper }
    );

    const imageFile = new File(['image'], 'test.png', { type: 'image/png' });
    const input = screen.getByLabelText(/upload file/i) as HTMLInputElement;

    await user.upload(input, imageFile);

    await waitFor(() => {
      const preview = screen.getByRole('img', { name: /test\.png/i });
      expect(preview).toBeInTheDocument();
    });
  });

  it('should allow canceling upload', async () => {
    const user = userEvent.setup();
    let cancelUpload: (() => void) | undefined;
    
    render(
      <FileUpload
        onUpload={async (file, { onCancel }) => {
          cancelUpload = onCancel;
          await new Promise(resolve => setTimeout(resolve, 1000));
          mockOnUpload(file);
        }}
        onError={mockOnError}
        cancellable
      />,
      { wrapper: Wrapper }
    );

    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/upload file/i) as HTMLInputElement;

    await user.upload(input, file);

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    cancelUpload?.();

    await waitFor(() => {
      expect(mockOnUpload).not.toHaveBeenCalled();
    });
  });
});

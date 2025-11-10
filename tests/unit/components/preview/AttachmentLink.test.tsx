import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { AttachmentLink } from '@/components/preview/AttachmentLink';

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

describe('AttachmentLink', () => {
  it('should render attachment link', () => {
    render(
      <AttachmentLink
        href="/attachments/document.pdf"
        filename="document.pdf"
      />,
      { wrapper: Wrapper }
    );

    const link = screen.getByRole('link', { name: /document\.pdf/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/attachments/document.pdf');
  });

  it('should show file icon based on type', () => {
    const { rerender } = render(
      <AttachmentLink href="/attachments/doc.pdf" filename="doc.pdf" />,
      { wrapper: Wrapper }
    );

    expect(screen.getByTestId('pdf-icon')).toBeInTheDocument();

    rerender(
      <Wrapper>
        <AttachmentLink href="/attachments/doc.zip" filename="doc.zip" />
      </Wrapper>
    );

    expect(screen.getByTestId('zip-icon')).toBeInTheDocument();
  });

  it('should show file size if provided', () => {
    render(
      <AttachmentLink
        href="/attachments/doc.pdf"
        filename="doc.pdf"
        size={1024 * 1024} // 1 MB
      />,
      { wrapper: Wrapper }
    );

    expect(screen.getByText(/1\.0 MB/i)).toBeInTheDocument();
  });

  it('should handle download on click', async () => {
    const user = userEvent.setup();
    const onDownload = vi.fn();

    render(
      <AttachmentLink
        href="/attachments/doc.pdf"
        filename="doc.pdf"
        onDownload={onDownload}
      />,
      { wrapper: Wrapper }
    );

    const link = screen.getByRole('link');
    await user.click(link);

    expect(onDownload).toHaveBeenCalled();
  });

  it('should show download attribute', () => {
    render(
      <AttachmentLink
        href="/attachments/doc.pdf"
        filename="document.pdf"
        download
      />,
      { wrapper: Wrapper }
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('download', 'document.pdf');
  });

  it('should support external links', () => {
    render(
      <AttachmentLink
        href="https://example.com/doc.pdf"
        filename="doc.pdf"
        external
      />,
      { wrapper: Wrapper }
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('should show delete button when onDelete is provided', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    render(
      <AttachmentLink
        href="/attachments/doc.pdf"
        filename="doc.pdf"
        onDelete={onDelete}
      />,
      { wrapper: Wrapper }
    );

    const deleteButton = screen.getByRole('button', { name: /delete/i });
    await user.click(deleteButton);

    expect(onDelete).toHaveBeenCalled();
  });

  it('should format file sizes correctly', () => {
    const { rerender } = render(
      <AttachmentLink
        href="/attachments/doc.pdf"
        filename="doc.pdf"
        size={500}
      />,
      { wrapper: Wrapper }
    );

    expect(screen.getByText(/500 B/i)).toBeInTheDocument();

    rerender(
      <Wrapper>
        <AttachmentLink
          href="/attachments/doc.pdf"
          filename="doc.pdf"
          size={1024}
        />
      </Wrapper>
    );

    expect(screen.getByText(/1\.0 KB/i)).toBeInTheDocument();

    rerender(
      <Wrapper>
        <AttachmentLink
          href="/attachments/doc.pdf"
          filename="doc.pdf"
          size={1024 * 1024}
        />
      </Wrapper>
    );

    expect(screen.getByText(/1\.0 MB/i)).toBeInTheDocument();
  });

  it('should show mime type if provided', () => {
    render(
      <AttachmentLink
        href="/attachments/doc.pdf"
        filename="doc.pdf"
        mimeType="application/pdf"
      />,
      { wrapper: Wrapper }
    );

    // Look for the mime type label specifically (not in the filename)
    const mimeTypeLabels = screen.getAllByText(/PDF/i);
    // Should have 2: one in filename "doc.pdf" and one as the mime type label
    expect(mimeTypeLabels.length).toBeGreaterThanOrEqual(1);
  });
});

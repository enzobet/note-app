import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ImagePreview } from '@/components/preview/ImagePreview';

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

describe('ImagePreview', () => {
  it('should render image with src', () => {
    render(
      <ImagePreview src="/attachments/test.png" alt="Test image" />,
      { wrapper: Wrapper }
    );

    const img = screen.getByRole('img', { name: 'Test image' });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/attachments/test.png');
  });

  it('should render alt text', () => {
    render(
      <ImagePreview src="/attachments/test.png" alt="My test image" />,
      { wrapper: Wrapper }
    );

    expect(screen.getByAltText('My test image')).toBeInTheDocument();
  });

  it('should support width and height props', () => {
    render(
      <ImagePreview
        src="/attachments/test.png"
        alt="Test"
        width={200}
        height={150}
      />,
      { wrapper: Wrapper }
    );

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('width', '200');
    expect(img).toHaveAttribute('height', '150');
  });

  it('should show loading state', () => {
    render(
      <ImagePreview src="/attachments/test.png" alt="Test" loading />,
      { wrapper: Wrapper }
    );

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('should show error state on load failure', async () => {
    const onError = vi.fn();
    render(
      <ImagePreview
        src="/attachments/nonexistent.png"
        alt="Test"
        onError={onError}
      />,
      { wrapper: Wrapper }
    );

    const img = screen.getByRole('img');
    img.dispatchEvent(new Event('error'));

    await waitFor(() => {
      expect(onError).toHaveBeenCalled();
      expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
    });
  });

  it('should support click to zoom', async () => {
    const onClick = vi.fn();
    render(
      <ImagePreview
        src="/attachments/test.png"
        alt="Test"
        onClick={onClick}
        zoomable
      />,
      { wrapper: Wrapper }
    );

    const img = screen.getByRole('img');
    img.click();

    expect(onClick).toHaveBeenCalled();
  });

  it('should display caption', () => {
    render(
      <ImagePreview
        src="/attachments/test.png"
        alt="Test"
        caption="This is a test image"
      />,
      { wrapper: Wrapper }
    );

    expect(screen.getByText('This is a test image')).toBeInTheDocument();
  });

  it('should apply lazy loading', () => {
    render(
      <ImagePreview src="/attachments/test.png" alt="Test" lazy />,
      { wrapper: Wrapper }
    );

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('loading', 'lazy');
  });
});

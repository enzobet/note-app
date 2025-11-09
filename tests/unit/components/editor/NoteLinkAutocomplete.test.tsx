import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { NoteLinkAutocomplete } from '@/components/editor/NoteLinkAutocomplete';
import type { NoteMetadata } from '@/models';
import { useRef } from 'react';

// Wrapper component for Mantine
const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

// Test component that includes a textarea
function TestComponent({
  notes,
  onSelect,
}: {
  notes: NoteMetadata[];
  onSelect: (title: string) => void;
}) {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  return (
    <>
      <textarea ref={inputRef} data-testid="editor" />
      <NoteLinkAutocomplete inputRef={inputRef} notes={notes} onSelect={onSelect} />
    </>
  );
}

describe('NoteLinkAutocomplete', () => {
  let mockNotes: NoteMetadata[];
  let mockOnSelect: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockNotes = [
      {
        id: '1',
        title: 'JavaScript Basics',
        filePath: 'javascript-basics.md',
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-01'),
        tags: ['programming', 'javascript'],
        attachments: [],
        links: [],
      },
      {
        id: '2',
        title: 'React Hooks Guide',
        filePath: 'react-hooks.md',
        createdAt: new Date('2025-01-02'),
        updatedAt: new Date('2025-01-02'),
        tags: ['react', 'hooks'],
        attachments: [],
        links: [],
      },
      {
        id: '3',
        title: 'TypeScript Advanced',
        filePath: 'typescript-advanced.md',
        createdAt: new Date('2025-01-03'),
        updatedAt: new Date('2025-01-03'),
        tags: ['typescript'],
        attachments: [],
        links: [],
      },
    ];

    mockOnSelect = vi.fn();
  });

  describe('Rendering', () => {
    it('should not show dropdown by default', () => {
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      expect(screen.queryByRole('option')).not.toBeInTheDocument();
    });

    it('should show dropdown when typing [[', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(mockNotes.length);
      });
    });

    it('should filter notes based on query', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[java');

      await waitFor(() => {
        expect(screen.getByText('JavaScript Basics')).toBeInTheDocument();
        expect(screen.queryByText('React Hooks Guide')).not.toBeInTheDocument();
        expect(screen.queryByText('TypeScript Advanced')).not.toBeInTheDocument();
      });
    });

    it('should show tags for notes', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getByText('programming, javascript')).toBeInTheDocument();
      });
    });

    it('should limit results to 10 items', async () => {
      const user = userEvent.setup();
      const manyNotes = Array.from({ length: 20 }, (_, i) => ({
        id: String(i),
        title: `Note ${i}`,
        filePath: `note-${i}.md`,
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: [],
        attachments: [],
        links: [],
      }));

      render(<TestComponent notes={manyNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        expect(options.length).toBeLessThanOrEqual(10);
      });
    });
  });

  describe('Keyboard Navigation', () => {
    it('should navigate with ArrowDown', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.keyboard('{ArrowDown}');

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        expect(options[1]).toHaveAttribute('aria-selected', 'true');
      });
    });

    it('should navigate with ArrowUp', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.keyboard('{ArrowDown}');
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{ArrowUp}');

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        expect(options[1]).toHaveAttribute('aria-selected', 'true');
      });
    });

    it('should not go below 0 with ArrowUp', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.keyboard('{ArrowUp}');

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        expect(options[0]).toHaveAttribute('aria-selected', 'true');
      });
    });

    it('should not go above list length with ArrowDown', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.keyboard('{ArrowDown}');
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{ArrowDown}'); // Extra

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        expect(options[2]).toHaveAttribute('aria-selected', 'true');
      });
    });

    it('should select with Enter key', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor') as HTMLTextAreaElement;
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(mockOnSelect).toHaveBeenCalledWith('JavaScript Basics');
      });
    });

    it('should close with Escape key', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByRole('option')).not.toBeInTheDocument();
      });
    });
  });

  describe('Mouse Interaction', () => {
    it('should select on click', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getByText('React Hooks Guide')).toBeInTheDocument();
      });

      await user.click(screen.getByText('React Hooks Guide'));

      expect(mockOnSelect).toHaveBeenCalledWith('React Hooks Guide');
    });

    it('should update selected index on hover', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      const secondOption = screen.getAllByRole('option')[1];
      await user.hover(secondOption);

      await waitFor(() => {
        expect(secondOption).toHaveAttribute('aria-selected', 'true');
      });
    });

    it('should close when clicking outside', async () => {
      const user = userEvent.setup();
      render(
        <div>
          <button data-testid="outside">Outside</button>
          <TestComponent notes={mockNotes} onSelect={mockOnSelect} />
        </div>,
        { wrapper: Wrapper }
      );

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.click(screen.getByTestId('outside'));

      await waitFor(() => {
        expect(screen.queryByRole('option')).not.toBeInTheDocument();
      });
    });
  });

  describe('Text Insertion', () => {
    it('should insert [[title]] at cursor position', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor') as HTMLTextAreaElement;
      await user.type(editor, 'Check out [[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(editor.value).toBe('Check out [[JavaScript Basics]]');
      });
    });

    it('should replace query text with selected title', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor') as HTMLTextAreaElement;
      await user.type(editor, '[[java');

      await waitFor(() => {
        expect(screen.getByText('JavaScript Basics')).toBeInTheDocument();
      });

      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(editor.value).toBe('[[JavaScript Basics]]');
      });
    });

    it('should preserve text after cursor', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor') as HTMLTextAreaElement;
      editor.value = 'Before [[ After';
      editor.setSelectionRange(9, 9); // After "Before [["

      // Trigger input event to update autocomplete
      const event = new Event('input', { bubbles: true });
      editor.dispatchEvent(event);

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(editor.value).toBe('Before [[JavaScript Basics]] After');
      });
    });

    it('should place cursor after inserted link', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor') as HTMLTextAreaElement;
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(3);
      });

      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(editor.selectionStart).toBe('[[JavaScript Basics]]'.length);
      });
    });
  });

  describe('Edge Cases', () => {
    it('should not show dropdown for empty notes list', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={[]} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.queryByRole('option')).not.toBeInTheDocument();
      });
    });

    it('should not show dropdown when query has no matches', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[nonexistent');

      await waitFor(() => {
        expect(screen.queryByRole('option')).not.toBeInTheDocument();
      });
    });

    it('should handle notes without tags', async () => {
      const user = userEvent.setup();
      const notesWithoutTags: NoteMetadata[] = [
        {
          id: '1',
          title: 'Simple Note',
          filePath: 'simple.md',
          createdAt: new Date(),
          updatedAt: new Date(),
          tags: [],
          attachments: [],
          links: [],
        },
      ];

      render(<TestComponent notes={notesWithoutTags} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[');

      await waitFor(() => {
        expect(screen.getByText('Simple Note')).toBeInTheDocument();
        // Should not crash when there are no tags
      });
    });

    it('should close dropdown when continuing to type and no matches', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[java');

      await waitFor(() => {
        expect(screen.getByText('JavaScript Basics')).toBeInTheDocument();
      });

      await user.type(editor, 'xyz');

      await waitFor(() => {
        expect(screen.queryByRole('option')).not.toBeInTheDocument();
      });
    });

    it('should reopen dropdown when deleting back to [[', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[java');

      await waitFor(() => {
        expect(screen.getByText('JavaScript Basics')).toBeInTheDocument();
      });

      // Trigger Escape to close
      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByRole('option')).not.toBeInTheDocument();
      });

      // Delete back to trigger again
      await user.type(editor, '{Backspace}{Backspace}{Backspace}{Backspace}');

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(mockNotes.length);
      });
    });
  });

  describe('Case Sensitivity', () => {
    it('should filter case-insensitively', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[JAVASCRIPT');

      await waitFor(() => {
        expect(screen.getByText('JavaScript Basics')).toBeInTheDocument();
      });
    });

    it('should match partial strings case-insensitively', async () => {
      const user = userEvent.setup();
      render(<TestComponent notes={mockNotes} onSelect={mockOnSelect} />, {
        wrapper: Wrapper,
      });

      const editor = screen.getByTestId('editor');
      await user.type(editor, '[[HOOKS');

      await waitFor(() => {
        expect(screen.getByText('React Hooks Guide')).toBeInTheDocument();
      });
    });
  });
});

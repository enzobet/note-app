import { useEffect, useState, useRef, useCallback } from 'react';
import { Paper, Text, Stack } from '@mantine/core';
import type { NoteMetadata } from '@/models';
import './NoteLinkAutocomplete.css';

export interface NoteLinkAutocompleteProps {
  /** Textarea or input element to attach autocomplete to */
  inputRef: React.RefObject<HTMLTextAreaElement | HTMLInputElement>;
  /** Available notes for autocomplete suggestions */
  notes: NoteMetadata[];
  /** Callback when a note title is selected */
  onSelect: (title: string) => void;
}

interface AutocompleteState {
  isOpen: boolean;
  query: string;
  position: { top: number; left: number };
  selectedIndex: number;
}

/**
 * NoteLinkAutocomplete - Autocomplete dropdown for wiki-style note links
 * 
 * Detects when user types "[[" and shows a dropdown of matching note titles.
 * User can navigate with arrow keys and select with Enter.
 * Inserts the selected title at the cursor position.
 */
export function NoteLinkAutocomplete({
  inputRef,
  notes,
  onSelect,
}: NoteLinkAutocompleteProps) {
  const [state, setState] = useState<AutocompleteState>({
    isOpen: false,
    query: '',
    position: { top: 0, left: 0 },
    selectedIndex: 0,
  });

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter notes based on query
  const filteredNotes = state.query
    ? notes
        .filter(note =>
          note.title.toLowerCase().includes(state.query.toLowerCase())
        )
        .slice(0, 10) // Limit to 10 suggestions
    : notes.slice(0, 10);

  // Calculate dropdown position based on cursor
  const calculatePosition = useCallback((element: HTMLTextAreaElement | HTMLInputElement) => {
    const cursorPosition = element.selectionStart || 0;
    const textBeforeCursor = element.value.substring(0, cursorPosition);
    
    // Simple approximation - this could be improved with canvas measurement
    const lines = textBeforeCursor.split('\n');
    const currentLine = lines[lines.length - 1] || '';
    const lineHeight = 20; // Approximate line height
    const charWidth = 8; // Approximate character width
    
    const rect = element.getBoundingClientRect();
    const top = rect.top + (lines.length * lineHeight);
    const left = rect.left + (currentLine.length * charWidth);
    
    return { top, left };
  }, []);

  // Handle input changes to detect [[ trigger
  useEffect(() => {
    const element = inputRef.current;
    if (!element) return;

    const handleInput = () => {
      const cursorPosition = element.selectionStart || 0;
      const textBeforeCursor = element.value.substring(0, cursorPosition);
      
      // Check if we just typed [[
      const match = textBeforeCursor.match(/\[\[([^\]]*?)$/);
      
      if (match) {
        const query = match[1] || '';
        const position = calculatePosition(element);
        
        setState({
          isOpen: true,
          query,
          position,
          selectedIndex: 0,
        });
      } else {
        setState(prev => ({ ...prev, isOpen: false }));
      }
    };

    // Listen to both native input events and React synthetic events
    element.addEventListener('input', handleInput);
    
    // For testing: React onChange triggers before input, so we use a timeout
    const checkTimeout = setInterval(() => {
      if (element.dataset.lastValue !== element.value) {
        element.dataset.lastValue = element.value;
        handleInput();
      }
    }, 10);

    return () => {
      element.removeEventListener('input', handleInput);
      clearInterval(checkTimeout);
    };
  }, [inputRef, calculatePosition]);

  // Handle note selection
  const handleSelect = useCallback((title: string) => {
    const element = inputRef.current;
    if (!element) return;

    const cursorPosition = element.selectionStart || 0;
    const textBeforeCursor = element.value.substring(0, cursorPosition);
    const textAfterCursor = element.value.substring(cursorPosition);
    
    // Find the [[ that triggered the autocomplete
    const match = textBeforeCursor.match(/\[\[([^\]]*?)$/);
    if (match) {
      const beforeLink = textBeforeCursor.substring(0, textBeforeCursor.length - match[0].length);
      const newValue = beforeLink + `[[${title}]]` + textAfterCursor;
      
      // Update input value
      element.value = newValue;
      
      // Set cursor position after the inserted link
      const newCursorPosition = beforeLink.length + `[[${title}]]`.length;
      element.setSelectionRange(newCursorPosition, newCursorPosition);
      
      // Trigger input event to update React state if needed
      const event = new Event('input', { bubbles: true });
      element.dispatchEvent(event);
    }

    onSelect(title);
    setState(prev => ({ ...prev, isOpen: false }));
  }, [inputRef, onSelect]);

  // Handle keyboard navigation
  useEffect(() => {
    const element = inputRef.current;
    if (!element || !state.isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!state.isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setState(prev => ({
            ...prev,
            selectedIndex: Math.min(prev.selectedIndex + 1, filteredNotes.length - 1),
          }));
          break;

        case 'ArrowUp':
          e.preventDefault();
          setState(prev => ({
            ...prev,
            selectedIndex: Math.max(prev.selectedIndex - 1, 0),
          }));
          break;

        case 'Enter':
          {
            const selectedNote = filteredNotes[state.selectedIndex];
            if (selectedNote) {
              e.preventDefault();
              handleSelect(selectedNote.title);
            }
          }
          break;

        case 'Escape':
          e.preventDefault();
          setState(prev => ({ ...prev, isOpen: false }));
          break;
      }
    };

    element.addEventListener('keydown', handleKeyDown as EventListener);
    return () => element.removeEventListener('keydown', handleKeyDown as EventListener);
  }, [inputRef, state.isOpen, state.selectedIndex, filteredNotes, handleSelect]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        state.isOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setState(prev => ({ ...prev, isOpen: false }));
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [state.isOpen, inputRef]);

  if (!state.isOpen || filteredNotes.length === 0) {
    return null;
  }

  return (
    <Paper
      ref={dropdownRef}
      className="note-link-autocomplete"
      style={{
        position: 'fixed',
        top: state.position.top,
        left: state.position.left,
        zIndex: 1000,
      }}
      shadow="md"
      p="xs"
      withBorder
    >
      <Stack gap="xs">
        {filteredNotes.map((note, index) => (
          <div
            key={note.id}
            className={`autocomplete-item ${index === state.selectedIndex ? 'selected' : ''}`}
            onClick={() => handleSelect(note.title)}
            onMouseEnter={() => setState(prev => ({ ...prev, selectedIndex: index }))}
            role="option"
            aria-selected={index === state.selectedIndex}
          >
            <Text size="sm">{note.title}</Text>
            {note.tags && note.tags.length > 0 && (
              <Text size="xs" c="dimmed">
                {note.tags.join(', ')}
              </Text>
            )}
          </div>
        ))}
      </Stack>
    </Paper>
  );
}

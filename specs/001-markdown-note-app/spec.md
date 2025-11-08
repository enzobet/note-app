# Feature Specification: Markdown Note-Taking Application

**Feature Branch**: `001-markdown-note-app`  
**Created**: 2025-11-08  
**Status**: Draft  
**Input**: User description: "build an app that will allow me to take notes. the notes need to be stored in a manner that allows me to easily choose where i store them. ideally, i'd be able to store the notes in a git repository, or even on google drive. the notes must stored in the markdown format. the app must support file uploads and embedding these in the note. notes must have the ability to be linked to each other. each note must be timestamped for when it was created, and when it was last updated. the interface to create and edit these files must be lite weight, but also have the basic capabilities to create the notes. the app must also support being able to create code snippets and diagrams. and because the notes are being stored in markdown format, the notes must be displayed in the parsed format, and not the raw markdown format. however, in-place editing of the note must be supported without disrupting how the note looks."

## User Scenarios & Testing *(mandatory)*


### User Story 1 - Create and Edit Notes with Live Preview (Priority: P1)

A user opens the app, creates a new note in markdown format, writes content with formatting (headings, lists, bold/italic text), and sees the formatted preview immediately without switching modes. The user can click on any part of the rendered note to edit that section in-place, with the rest of the note remaining in preview mode.

**Why this priority**: This is the core value proposition - the ability to create and edit markdown notes with a seamless editing experience. Without this, the app has no purpose.

**Independent Test**: Can be fully tested by creating a new note, typing markdown syntax, verifying it renders correctly, clicking to edit inline, and saving changes. Delivers immediate value as a basic markdown note editor.

**Acceptance Scenarios**:

1. **Given** the app is open, **When** the user clicks "New Note", **Then** a blank note editor appears with a default title placeholder
2. **Given** a blank note is open, **When** the user types markdown syntax (e.g., `# Heading`, `**bold**`, `- list item`), **Then** the content is immediately rendered in formatted view
3. **Given** a rendered note, **When** the user clicks on any text section, **Then** that section switches to edit mode showing raw markdown while the rest remains rendered
4. **Given** a section is in edit mode, **When** the user clicks outside or presses Escape, **Then** the section returns to rendered preview mode
5. **Given** a note has content, **When** the user closes the note, **Then** the note is automatically saved with creation and last-modified timestamps

---

### User Story 2 - Flexible Storage Backend Selection (Priority: P1)

A user configures where their notes should be stored by choosing from available storage options (local filesystem, Git repository, or cloud storage). The app adapts to the chosen storage mechanism transparently, and the user can switch storage locations without losing existing notes.

**Why this priority**: Storage flexibility is a key differentiator and must work from the start. Users need to trust where their data lives before investing in creating content.

**Independent Test**: Can be fully tested by configuring different storage backends (local folder, Git repo, cloud drive), creating notes in each, verifying persistence, and switching between backends. Delivers value as users can control their data location.

**Acceptance Scenarios**:

1. **Given** the app is first launched, **When** the user opens settings, **Then** storage options are presented: Local Folder, Git Repository, Google Drive
2. **Given** the user selects "Local Folder", **When** the user chooses a directory, **Then** all notes are saved as `.md` files in that directory
3. **Given** the user selects "Git Repository", **When** the user provides a repository path, **Then** notes are saved as `.md` files and can be committed/pushed via the app or external Git tools
4. **Given** the user selects "Google Drive", **When** the user authenticates with Google, **Then** notes are synced to a designated Google Drive folder
5. **Given** notes exist in one storage location, **When** the user switches to a different storage backend, **Then** existing notes remain accessible and the user can choose to migrate or maintain separate collections

---

### User Story 3 - Link Notes Together (Priority: P2)

A user creates wiki-style links between notes using a simple syntax (e.g., `[[Note Title]]` or `[[note-filename]]`), and can click these links to navigate between related notes. The app shows backlinks indicating which notes link to the current note.

**Why this priority**: Linking enables knowledge management and networked thinking, which differentiates this from simple note-taking. However, basic note creation must work first.

**Independent Test**: Can be fully tested by creating multiple notes, adding links between them using the link syntax, clicking links to navigate, and viewing backlinks panel. Delivers value as a personal wiki system.

**Acceptance Scenarios**:

1. **Given** a note is open, **When** the user types `[[Another Note]]`, **Then** the text is rendered as a clickable link
2. **Given** a note link exists, **When** the user clicks the link and the target note exists, **Then** the target note opens
3. **Given** a note link exists, **When** the user clicks the link and the target note does not exist, **Then** a new note is created with that title
4. **Given** multiple notes link to the current note, **When** the user views the note, **Then** a "Linked References" section shows all notes that link to this one
5. **Given** a note is renamed, **When** other notes contain links to the old name, **Then** the system automatically updates all links throughout the note collection to reference the new name

---

### User Story 4 - Embed Files and Media (Priority: P2)

A user attaches files (images, PDFs, documents) to notes by uploading or drag-and-drop, and these files are embedded in the note preview. Images display inline, and other files show as download links. Embedded content is stored alongside notes in the chosen storage backend.

**Why this priority**: File embedding enriches notes with visual and reference materials, making them more useful. It builds on core editing functionality.

**Independent Test**: Can be fully tested by creating a note, uploading an image and PDF, verifying they appear correctly in preview, and checking that files are stored in the storage backend. Delivers value as a richer note format.

**Acceptance Scenarios**:

1. **Given** a note is open, **When** the user clicks "Upload File" or drags a file into the editor, **Then** the file is uploaded and markdown syntax is inserted (e.g., `![image](attachments/image.png)`)
2. **Given** an image is embedded using markdown syntax, **When** the note is in preview mode, **Then** the image displays inline at full or constrained width
3. **Given** a non-image file is embedded, **When** the note is in preview mode, **Then** a download link with file name and size appears
4. **Given** files are uploaded, **When** notes are stored in the chosen backend, **Then** files are saved in an `attachments/` subdirectory alongside notes
5. **Given** a note with embedded files, **When** the note is moved or synced, **Then** embedded files move with the note maintaining relative paths

---

### User Story 5 - Code Snippets and Syntax Highlighting (Priority: P3)

A user creates code snippets in notes using markdown fenced code blocks with language specification (e.g., ` ```python`), and the app renders these with syntax highlighting. Common languages are supported (JavaScript, Python, Java, C++, SQL, etc.).

**Why this priority**: Developers and technical users need code snippets, but this is an enhancement to core functionality rather than essential for initial use.

**Independent Test**: Can be fully tested by creating a note with code blocks in various languages, verifying syntax highlighting appears correctly, and copying code. Delivers value for technical note-taking.

**Acceptance Scenarios**:

1. **Given** a note is open, **When** the user types a fenced code block with language (e.g., ` ```javascript`), **Then** the code is rendered with syntax highlighting in preview mode
2. **Given** a code block in preview mode, **When** the user hovers over it, **Then** a "Copy" button appears
3. **Given** a code block with "Copy" button, **When** the user clicks it, **Then** the code is copied to clipboard
4. **Given** a code block without language specification, **When** rendered, **Then** it displays in monospace font without syntax highlighting
5. **Given** syntax highlighting is rendered, **When** switching between light/dark themes, **Then** the syntax highlighting theme adapts appropriately

---

### User Story 6 - Create Diagrams (Priority: P3)

A user creates diagrams using text-based diagram syntax (Mermaid or similar), and these render as visual diagrams in preview mode. Common diagram types supported include flowcharts, sequence diagrams, and entity-relationship diagrams.

**Why this priority**: Diagrams enhance visual communication in notes, but are not essential for the core note-taking experience.

**Independent Test**: Can be fully tested by creating a note with diagram syntax, verifying the diagram renders visually, and editing the diagram code. Delivers value for visual thinkers and technical documentation.

**Acceptance Scenarios**:

1. **Given** a note is open, **When** the user types a diagram code block (e.g., ` ```mermaid`), **Then** the diagram renders visually in preview mode
2. **Given** a rendered diagram, **When** the user clicks on it, **Then** the user can edit the underlying text-based diagram code
3. **Given** diagram syntax has an error, **When** rendered, **Then** an error message displays instead of broken rendering
4. **Given** a valid diagram, **When** the user updates the code, **Then** the diagram re-renders immediately upon exiting edit mode
5. **Given** a diagram is rendered, **When** the user exports the note, **Then** the diagram remains as a Mermaid code block to preserve editability and flexibility

---

### Edge Cases

- What happens when a note file is modified externally (e.g., edited in another editor) while the app is open?
- How does the system handle very large notes (10,000+ lines or 1MB+ file size)?
- What happens when storage backend becomes unavailable (network loss, drive unmounted, Git conflicts)?
- How does the app handle special characters or emojis in note titles and filenames?
- What happens when multiple devices edit the same note simultaneously in a synced storage backend?
- How does the system handle embedded files that no longer exist or paths that break?
- What happens when a user tries to create a note with a title that already exists?
- How does inline editing work when clicking on complex rendered elements like tables or nested lists?

## Requirements *(mandatory)*

### Functional Requirements

#### Core Note Management

- **FR-001**: System MUST create new notes with automatically generated creation timestamps
- **FR-002**: System MUST update last-modified timestamps whenever note content changes
- **FR-003**: System MUST save all notes in standard markdown (.md) format
- **FR-004**: System MUST autosave notes within 2 seconds of the user stopping typing
- **FR-005**: System MUST allow users to manually save notes with explicit save action (keyboard shortcut)
- **FR-006**: System MUST display a visual indicator when a note has unsaved changes

#### Markdown Editing and Rendering

- **FR-007**: System MUST render markdown syntax in real-time as formatted preview (headings, bold, italic, lists, quotes, horizontal rules)
- **FR-008**: System MUST support inline editing where clicking on rendered content switches that section to raw markdown editing
- **FR-009**: System MUST preserve the rendered view of all content except the section currently being edited
- **FR-010**: System MUST support standard markdown tables with proper formatting
- **FR-011**: System MUST support task lists with checkboxes (- [ ] and - [x] syntax)
- **FR-012**: System MUST support markdown footnotes and reference-style links

#### Storage Backend

- **FR-013**: System MUST support local filesystem storage with user-selected directory
- **FR-014**: System MUST support Git repository storage with commit capabilities
- **FR-015**: System MUST support Google Drive cloud storage with authentication
- **FR-016**: System MUST organize notes as individual .md files with readable filenames
- **FR-017**: System MUST allow users to switch storage backends through settings
- **FR-018**: System MUST preserve note metadata (timestamps) when moving between storage backends
- **FR-019**: System MUST handle storage backend unavailability gracefully with offline mode and queued operations

#### Note Linking

- **FR-020**: System MUST support wiki-style note links using [[Note Title]] syntax
- **FR-021**: System MUST render note links as clickable elements in preview mode
- **FR-022**: System MUST navigate to the target note when a link is clicked
- **FR-023**: System MUST create a new note if the user clicks a link to a non-existent note
- **FR-024**: System MUST display backlinks showing which notes link to the current note
- **FR-025**: System MUST provide autocomplete suggestions when typing note links
- **FR-026**: System MUST automatically update all note links throughout the collection when a note is renamed

#### File Attachments

- **FR-027**: System MUST support uploading files via button click or drag-and-drop
- **FR-028**: System MUST store uploaded files in an attachments folder relative to notes
- **FR-029**: System MUST insert proper markdown syntax for uploaded files
- **FR-030**: System MUST display images inline in preview mode
- **FR-031**: System MUST display non-image files as download links with file metadata (name, size, type)
- **FR-032**: System MUST support common image formats (PNG, JPG, GIF, SVG, WebP)
- **FR-033**: System MUST limit maximum file upload size to 500MB per file to support high-quality screenshots and larger media files

#### Code Snippets

- **FR-034**: System MUST render fenced code blocks with syntax highlighting
- **FR-035**: System MUST support at minimum: JavaScript, Python, TypeScript, Java, C++, C#, Go, Rust, Ruby, PHP, SQL, HTML, CSS, JSON, YAML, Markdown, Shell/Bash
- **FR-036**: System MUST provide a copy-to-clipboard button for code blocks
- **FR-037**: System MUST display line numbers for code blocks
- **FR-038**: System MUST adapt syntax highlighting colors to match light/dark theme

#### Diagrams

- **FR-039**: System MUST render Mermaid diagram syntax as visual diagrams
- **FR-040**: System MUST support at minimum: flowcharts, sequence diagrams, class diagrams, entity-relationship diagrams, gantt charts
- **FR-041**: System MUST allow inline editing of diagram code by clicking on rendered diagram
- **FR-042**: System MUST display helpful error messages when diagram syntax is invalid

#### User Interface

- **FR-043**: System MUST provide a lightweight, responsive interface that loads in under 2 seconds
- **FR-044**: System MUST support keyboard shortcuts for common actions (new note, save, search, bold, italic, code)
- **FR-045**: System MUST provide a note list/sidebar showing all available notes
- **FR-046**: System MUST support full-text search across all notes
- **FR-047**: System MUST support filtering notes by date, tags, or other metadata
- **FR-048**: System MUST support both light and dark themes
- **FR-049**: System MUST preserve user preferences (theme, storage backend, editor settings) between sessions

### Key Entities

- **Note**: A markdown document with title, content (markdown text), creation timestamp, last-modified timestamp, optional tags, and file path. Each note maps to a single .md file in storage.

- **Attachment**: An uploaded file (image, document, etc.) associated with a note, stored with relative path, file size, mime type, and upload timestamp. Attachments are referenced within notes using markdown syntax.

- **Note Link**: A connection between two notes, consisting of source note, target note (or title for non-existent notes), and link text. Enables bidirectional navigation and backlink tracking.

- **Storage Backend**: Configuration for where notes are persisted, including backend type (local/git/cloud), connection parameters (path, credentials), sync state, and last sync timestamp.

- **User Settings**: Application configuration including active storage backend, theme preference, keyboard shortcuts, editor options (font size, line height), and window layout preferences.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a new note and start typing within 1 second of clicking "New Note"
- **SC-002**: Markdown content renders to preview format within 100 milliseconds of user stopping typing
- **SC-003**: Users can switch between rendered and edit mode for any content section with a single click
- **SC-004**: The app successfully saves and loads notes from all three storage backends (local, Git, Google Drive) without data loss
- **SC-005**: Users can navigate between linked notes with less than 500 milliseconds latency
- **SC-006**: The app handles note collections of at least 1,000 notes without performance degradation
- **SC-007**: Full-text search returns results within 1 second for note collections up to 10,000 notes
- **SC-008**: Embedded images display at native resolution or properly scaled within 500 milliseconds
- **SC-009**: Code snippets render with syntax highlighting for all supported languages within 200 milliseconds
- **SC-010**: Diagrams render visually within 1 second of entering preview mode
- **SC-011**: 95% of users successfully create, edit, and save their first note without consulting documentation
- **SC-012**: The app launches and displays the note list in under 2 seconds on typical hardware
- **SC-013**: File uploads complete within 5 seconds for files up to the maximum size limit
- **SC-014**: The app remains responsive (UI interactions <100ms) even while performing background operations like syncing

## Assumptions

- Users have basic familiarity with markdown syntax or are willing to learn through in-app help or tooltips
- Users using Git storage have Git installed on their system and understand basic Git concepts
- Users using Google Drive have a Google account and are comfortable with OAuth authentication
- Network connectivity is available for cloud storage operations (with graceful offline handling)
- Notes are primarily text-based; extremely large binary attachments may impact performance
- Users on desktop/laptop devices (mobile support is not prioritized in this specification)
- Users want automatic saving rather than explicit manual save as primary workflow
- Standard markdown flavor is sufficient (no need for exotic or proprietary markdown extensions)
- Diagram rendering using Mermaid syntax meets user needs for visual documentation


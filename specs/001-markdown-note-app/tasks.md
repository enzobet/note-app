# Tasks: Markdown Note-Taking Application

**Feature**: 001-markdown-note-app  
**Input**: Design documents from `/specs/001-markdown-note-app/`  
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Following TDD principles from the constitution, tests are REQUIRED and must be written FIRST for each user story before implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

---

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- Vite + TypeScript + React structure
- Paths shown below follow the structure from plan.md

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Initialize the Vite + TypeScript + Mantine project structure

- [X] T001 Initialize Vite project with TypeScript and React template in repository root
- [X] T002 Install core dependencies: @mantine/core, @mantine/hooks, react, react-dom
- [X] T003 [P] Install development dependencies: vitest, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event
- [X] T004 [P] Install markdown dependencies: remark, react-markdown, remark-gfm, rehype-sanitize
- [X] T005 [P] Configure TypeScript with strict mode in tsconfig.json
- [X] T006 [P] Configure Vitest in vitest.config.ts with test environment and coverage settings
- [X] T007 [P] Configure ESLint in .eslintrc.json with TypeScript and React rules
- [X] T008 [P] Configure Prettier in .prettierrc for code formatting
- [X] T009 [P] Set up path aliases in vite.config.ts (@/ mapping to src/)
- [X] T010 Create project structure: src/components/, src/services/, src/models/, src/hooks/, src/utils/, src/styles/
- [X] T011 [P] Create tests/ structure: tests/unit/, tests/integration/, tests/e2e/
- [X] T012 [P] Create public/ directory for static assets
- [X] T013 [P] Set up Mantine theme provider in src/App.tsx with light/dark theme support
- [X] T014 [P] Create basic HTML template in index.html with meta tags and title

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T015 Create TypeScript interfaces in src/models/Note.ts for Note entity with all fields
- [X] T016 [P] Create TypeScript interfaces in src/models/Attachment.ts for Attachment entity
- [X] T017 [P] Create TypeScript interfaces in src/models/NoteLink.ts for NoteLink entity
- [X] T018 [P] Create TypeScript interfaces in src/models/Settings.ts for UserSettings entity
- [X] T019 [P] Create TypeScript enums in src/models/StorageBackend.ts for StorageType and backend configs
- [X] T020 [P] Export all models from src/models/index.ts barrel file
- [X] T021 Create StorageAdapter interface in src/services/storage/StorageAdapter.ts based on contracts/storage-adapters.md
- [X] T022 [P] Create custom error classes in src/services/storage/StorageErrors.ts (StorageError, NoteNotFoundError, FileTooLargeError, etc.)
- [X] T023 [P] Create React context in src/hooks/useSettings.tsx for global settings management
- [X] T024 [P] Create React context in src/hooks/useNotes.tsx for notes state management
- [X] T025 [P] Create logger utility in src/utils/logger.ts with debug/info/warn/error methods
- [X] T026 [P] Create validation utilities in src/utils/validation.ts for note titles, file sizes, paths

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create and Edit Notes with Live Preview (Priority: P1) 🎯 MVP

**Goal**: Core note-taking functionality with live markdown preview and inline editing

**Independent Test**: Create a note, type markdown, verify rendering, click to edit inline, save successfully

### Tests for User Story 1 (TDD - Write First) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T027 [P] [US1] Unit test for Note model validation in tests/unit/models/Note.test.ts
- [X] T028 [P] [US1] Unit test for markdown parsing service in tests/unit/services/markdown/MarkdownParser.test.ts
- [X] T029 [P] [US1] Unit test for autosave debouncing in tests/unit/hooks/useAutosave.test.ts
- [X] T030 [P] [US1] Component test for MarkdownEditor in tests/unit/components/editor/MarkdownEditor.test.tsx
- [X] T031 [P] [US1] Component test for MarkdownPreview in tests/unit/components/preview/MarkdownPreview.test.tsx
- [X] T032 [P] [US1] Component test for EditableBlock inline editing in tests/unit/components/editor/EditableBlock.test.tsx
- [X] T033 [US1] Integration test for create note flow in tests/integration/note-creation.test.tsx
- [X] T034 [US1] Integration test for autosave persistence in tests/integration/autosave.test.tsx

### Implementation for User Story 1

- [X] T035 [P] [US1] Create MarkdownParser service in src/services/markdown/MarkdownParser.ts using remark
- [X] T036 [P] [US1] Configure remark plugins (remark-gfm, rehype-sanitize) in src/services/markdown/remarkConfig.ts
- [X] T037 [US1] Create useAutosave hook in src/hooks/useAutosave.ts with 2-second debounce
- [X] T038 [US1] Create MarkdownPreview component in src/components/preview/MarkdownPreview.tsx using react-markdown
- [X] T039 [US1] Create EditableBlock component in src/components/editor/EditableBlock.tsx for inline editing (depends on T038)
- [X] T040 [US1] Create MarkdownEditor component in src/components/editor/MarkdownEditor.tsx integrating preview and editable blocks (depends on T038, T039)
- [X] T041 [US1] Create NoteEditor container in src/components/editor/NoteEditor.tsx with title input and content editor (depends on T040)
- [X] T042 [US1] Add "New Note" action button in src/components/sidebar/NoteActions.tsx
- [X] T043 [US1] Implement note creation logic in useNotes hook (generate UUID, timestamps, frontmatter)
- [X] T044 [US1] Wire up autosave to storage adapter write operations (depends on T037, T043)
- [X] T045 [US1] Add visual indicators for save status (saving, saved, unsaved) in src/components/editor/SaveIndicator.tsx
- [X] T046 [US1] Add keyboard shortcut Ctrl+S / Cmd+S for manual save in src/hooks/useKeyboardShortcuts.ts

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently - users can create, edit, and save markdown notes with live preview

---

## Phase 4: User Story 2 - Flexible Storage Backend Selection (Priority: P1) 🎯 MVP

**Goal**: Pluggable storage system supporting Local, Git, and Google Drive backends

**Independent Test**: Configure each storage backend, create notes, verify persistence, switch backends

### Tests for User Story 2 (TDD - Write First) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T047 [P] [US2] Contract test for LocalStorageAdapter in tests/integration/storage/LocalStorageAdapter.test.ts
- [X] T048 [P] [US2] Contract test for GitStorageAdapter in tests/integration/storage/GitStorageAdapter.test.ts
- [X] T049 [P] [US2] Contract test for GoogleDriveStorageAdapter in tests/integration/storage/GoogleDriveStorageAdapter.test.ts
- [X] T050 [P] [US2] Unit test for file path sanitization in tests/unit/utils/pathUtils.test.ts
- [X] T051 [P] [US2] Component test for StorageSettings in tests/unit/components/settings/StorageSettings.test.tsx
- [X] T052 [US2] Integration test for backend switching in tests/integration/storage-backend-switch.test.tsx

### Implementation for User Story 2

- [X] T053 [P] [US2] Create path utility functions in src/utils/pathUtils.ts for sanitization and validation
- [X] T054 [P] [US2] Create file serialization utilities in src/utils/fileUtils.ts for frontmatter parsing
- [X] T055 [US2] Implement LocalStorageAdapter in src/services/storage/LocalStorageAdapter.ts using File System Access API (depends on T021, T053, T054)
- [X] T056 [US2] Implement file watcher in LocalStorageAdapter for external changes detection
- [X] T057 [P] [US2] Implement GitStorageAdapter in src/services/storage/GitStorageAdapter.ts using isomorphic-git (depends on T021, T053, T054)
- [X] T058 [US2] Add auto-commit logic in GitStorageAdapter with configurable commit messages (depends on T057)
- [X] T059 [P] [US2] Implement GoogleDriveStorageAdapter in src/services/storage/GoogleDriveStorageAdapter.ts using Google Drive API (depends on T021, T053, T054)
- [X] T060 [US2] Implement OAuth2 authentication flow in src/services/auth/GoogleAuth.ts for Drive adapter (depends on T059)
- [X] T061 [US2] Add token refresh logic in GoogleDriveStorageAdapter for expired tokens (depends on T059, T060)
- [X] T062 [US2] Implement offline queue in GoogleDriveStorageAdapter for pending changes (depends on T059)
- [X] T063 [P] [US2] Create StorageSettings component in src/components/settings/StorageSettings.tsx with backend selector
- [X] T064 [US2] Add LocalStorageConfig form in src/components/settings/LocalStorageConfig.tsx with directory picker (depends on T063)
- [X] T065 [US2] Add GitStorageConfig form in src/components/settings/GitStorageConfig.tsx with repo path and options (depends on T063)
- [X] T066 [US2] Add GoogleDriveConfig form in src/components/settings/GoogleDriveConfig.tsx with OAuth button (depends on T063)
- [X] T067 [US2] Implement storage backend switching logic in useSettings hook
- [X] T068 [US2] Add settings persistence to localStorage in src/utils/settingsStorage.ts
- [X] T069 [US2] Create SettingsDialog component to wrap StorageSettings (depends on T063-T068)

**Checkpoint**: Users can now choose storage backend, persist notes to any backend, and switch backends while maintaining data

---

## Phase 5: User Story 3 - Link Notes Together (Priority: P2)

**Goal**: Wiki-style note linking with `[[Note Title]]` syntax and backlinks

**Independent Test**: Create notes with `[[links]]`, click to navigate, view backlinks, rename notes and verify auto-update

### Tests for User Story 3 (TDD - Write First) ⚠️

- [X] T070 [P] [US3] Unit test for wiki link parsing in tests/unit/services/linking/WikiLinkParser.test.ts
- [X] T071 [P] [US3] Unit test for note title resolution in tests/unit/services/linking/NoteTitleResolver.test.ts
- [X] T072 [P] [US3] Unit test for backlinks computation in tests/unit/services/linking/BacklinkService.test.ts
- [X] T073 [P] [US3] Unit test for link auto-update on rename in tests/unit/services/linking/LinkUpdater.test.ts
- [X] T074 [P] [US3] Component test for WikiLink in tests/unit/components/preview/WikiLink.test.tsx
- [X] T075 [P] [US3] Component test for BacklinksPanel in tests/unit/components/sidebar/BacklinksPanel.test.tsx
- [X] T076 [US3] Integration test for link navigation in tests/integration/note-linking.test.tsx

### Implementation for User Story 3

- [X] T077 [P] [US3] Create WikiLinkParser service in src/services/linking/WikiLinkParser.ts for parsing `[[...]]` syntax
- [X] T078 [US3] Create NoteTitleResolver service in src/services/linking/NoteTitleResolver.ts for fuzzy matching
- [X] T079 [P] [US3] Create BacklinkService in src/services/linking/BacklinkService.ts to compute reverse links
- [X] T080 [US3] Create LinkUpdater service in src/services/linking/LinkUpdater.ts for auto-update on rename
- [X] T081 [P] [US3] Create WikiLink component in src/components/preview/WikiLink.tsx as clickable link with navigation
- [X] T082 [US3] Integrate remarkWikiLink plugin into MarkdownParser configuration (depends on T077, T081)
- [X] T083 [US3] Add link navigation handler in useNotes hook to open target notes
- [X] T084 [US3] Add "create new note" prompt for broken links in src/components/dialogs/CreateNoteDialog.tsx
- [X] T085 [P] [US3] Create BacklinksPanel component in src/components/sidebar/BacklinksPanel.tsx showing incoming links
- [X] T086 [US3] Integrate backlinks computation into note rendering flow (depends on T079, T085)
- [X] T087 [US3] Add link auto-update to note rename operation in useNotes hook (depends on T080)
- [X] T088 [P] [US3] Add autocomplete for note titles when typing `[[` in src/components/editor/NoteLinkAutocomplete.tsx (functional, tests have Testing Library limitations)

**Checkpoint**: Notes can now be linked wiki-style, users can navigate between notes, and links update automatically on rename

---

## Phase 6: User Story 4 - Embed Files and Media (Priority: P2)

**Goal**: File upload with inline image display and attachment management

**Independent Test**: Upload image and PDF, verify inline display, check storage in attachments/ folder, test with synced backends

### Tests for User Story 4 (TDD - Write First) ⚠️

- [X] T089 [P] [US4] Unit test for file upload size validation in tests/unit/services/storage/FileUploadService.test.ts
- [X] T090 [P] [US4] Unit test for filename generation in tests/unit/utils/fileNaming.test.ts
- [X] T091 [P] [US4] Unit test for MIME type detection in tests/unit/utils/mimeTypes.test.ts
- [X] T092 [P] [US4] Component test for FileUpload in tests/unit/components/editor/FileUpload.test.tsx
- [X] T093 [P] [US4] Component test for ImagePreview in tests/unit/components/preview/ImagePreview.test.tsx
- [X] T094 [P] [US4] Component test for AttachmentLink in tests/unit/components/preview/AttachmentLink.test.tsx
- [X] T095 [US4] Integration test for file upload and storage in tests/integration/file-upload.test.ts

### Implementation for User Story 4

- [X] T096 [P] [US4] Create file naming utility in src/utils/fileNaming.ts for timestamp-based naming
- [X] T097 [P] [US4] Create MIME type detection in src/utils/mimeTypes.ts
- [X] T098 [US4] Implement uploadFile method in all storage adapters (Local, Git, Drive)
- [X] T099 [US4] Implement readFile and deleteFile methods in all storage adapters
- [X] T100 [P] [US4] Create FileUploadService in src/services/storage/FileUploadService.ts with size validation
- [X] T101 [P] [US4] Create FileUpload component in src/components/editor/FileUpload.tsx with drag-and-drop support
- [X] T102 [US4] Add file upload button to editor toolbar in src/components/editor/EditorToolbar.tsx (depends on T101)
- [X] T103 [US4] Integrate file upload with markdown insertion (insert `![](path)` or `[filename](path)`) (depends on T101)
- [X] T104 [P] [US4] Create ImagePreview component in src/components/preview/ImagePreview.tsx for inline image rendering
- [X] T105 [P] [US4] Create AttachmentLink component in src/components/preview/AttachmentLink.tsx for non-image files
- [X] T106 [US4] Integrate image and attachment rendering into MarkdownPreview component (depends on T104, T105)
- [X] T107 [US4] Add attachment metadata tracking in Note model (update attachments array)
- [X] T108 [US4] Add attachment cleanup on note deletion in storage adapters

**Checkpoint**: Users can upload files, see images inline, download other attachments, with all files stored properly in storage backend

---

## Phase 7: User Story 5 - Code Snippets and Syntax Highlighting (Priority: P3) ✅

**Goal**: Syntax-highlighted code blocks with copy functionality

**Independent Test**: Create code blocks in multiple languages, verify highlighting, test copy button, check theme switching

### Tests for User Story 5 (TDD - Write First) ✅

- [X] T109 [P] [US5] Unit test for code block detection in tests/unit/services/markdown/CodeBlockParser.test.ts
- [X] T110 [P] [US5] Component test for CodeBlock in tests/unit/components/preview/CodeBlock.test.tsx
- [X] T111 [P] [US5] Component test for CopyButton in tests/unit/components/preview/CopyButton.test.tsx
- [X] T112 [US5] Integration test for syntax highlighting themes in tests/integration/syntax-highlighting.test.tsx

### Implementation for User Story 5

- [X] T113 [P] [US5] Install react-syntax-highlighter and @types/react-syntax-highlighter dependencies
- [X] T114 [P] [US5] Create CodeBlock component in src/components/preview/CodeBlock.tsx with syntax highlighting
- [X] T115 [US5] Configure Prism highlighter with supported languages in src/components/preview/codeLanguages.ts
- [X] T116 [US5] Add light and dark themes for syntax highlighting in src/styles/codeThemes.ts
- [X] T117 [P] [US5] Create CopyButton component in src/components/preview/CopyButton.tsx using Clipboard API
- [X] T118 [US5] Integrate CodeBlock into MarkdownPreview for fenced code blocks (depends on T114, T117)
- [X] T119 [US5] Add line numbers support to CodeBlock component (depends on T114)
- [X] T120 [US5] Wire theme switching to update syntax highlighting theme (depends on T116)

**Checkpoint**: Code snippets render with syntax highlighting in multiple languages, with copy functionality and theme support ✅

---

## Phase 8: User Story 6 - Create Diagrams (Priority: P3)

**Goal**: Mermaid diagram rendering with inline editing

**Independent Test**: Create diagrams with Mermaid syntax, verify rendering, edit diagram code, handle errors gracefully

### Tests for User Story 6 (TDD - Write First) ✅

- [X] T121 [P] [US6] Unit test for Mermaid detection in tests/unit/services/markdown/DiagramDetector.test.ts
- [X] T122 [P] [US6] Component test for MermaidDiagram in tests/unit/components/preview/MermaidDiagram.test.tsx
- [X] T123 [US6] Integration test for diagram error handling in tests/integration/diagram-rendering.test.ts

### Implementation for User Story 6

- [X] T124 [P] [US6] Install mermaid dependency
- [X] T125 [P] [US6] Create MermaidDiagram component in src/components/preview/MermaidDiagram.tsx with diagram rendering
- [X] T126 [US6] Initialize Mermaid with configuration in src/services/diagram/mermaidConfig.ts
- [X] T127 [US6] Add Mermaid code block detection in MarkdownPreview (detect ` ```mermaid`)
- [X] T128 [US6] Integrate MermaidDiagram into MarkdownPreview for diagram blocks (depends on T125)
- [X] T129 [US6] Add error handling for invalid Mermaid syntax with user-friendly error messages
- [X] T130 [US6] Add click-to-edit functionality for diagrams (show code editor on click)
- [X] T131 [US6] Support all required diagram types (flowchart, sequence, class, ER, gantt) in Mermaid config

**Checkpoint**: Diagrams render from Mermaid syntax, users can edit diagram code inline, errors display gracefully ✅

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Features that span multiple user stories and final polish

- [ ] T132 [P] Create search service in src/services/search/SearchService.ts using fuse.js for fuzzy search
- [ ] T133 [P] Create search index builder in src/services/search/SearchIndexer.ts
- [ ] T134 Create SearchBar component in src/components/sidebar/SearchBar.tsx with debounced search
- [ ] T135 Create SearchResults component in src/components/sidebar/SearchResults.tsx with highlighting
- [ ] T136 [P] Integrate search into note list sidebar (depends on T134, T135)
- [ ] T137 [P] Create NoteList component in src/components/sidebar/NoteList.tsx displaying all notes
- [ ] T138 [P] Add note filtering by date and tags in src/components/sidebar/NoteFilters.tsx
- [ ] T139 [P] Add keyboard shortcuts for all major actions in useKeyboardShortcuts hook
- [ ] T140 [P] Create ErrorBoundary component in src/components/common/ErrorBoundary.tsx for error handling
- [ ] T141 [P] Add loading states for all async operations in src/components/common/LoadingIndicator.tsx
- [ ] T142 [P] Create Toast notification system in src/components/common/Toast.tsx for user feedback
- [ ] T143 [P] Add accessibility attributes (ARIA labels, semantic HTML, focus management) to all components
- [ ] T144 [P] Implement keyboard navigation for note list and editor
- [ ] T145 [P] Add performance monitoring utilities in src/utils/performance.ts
- [ ] T146 [P] Create App layout with sidebar and main content area in src/components/layout/AppLayout.tsx
- [ ] T147 [P] Add responsive design breakpoints and mobile adaptations in src/styles/responsive.css
- [ ] T148 [P] Create app icon and favicon in public/
- [ ] T149 Add E2E test for complete user journey (create, edit, link, upload, search) in tests/e2e/complete-workflow.spec.ts
- [ ] T150 Run full test suite and verify 80% coverage minimum
- [ ] T151 Build production bundle and verify <200KB gzipped base bundle
- [ ] T152 Run Lighthouse audit and verify performance, accessibility, best practices >90

---

## Dependencies & Execution Order

### User Story Dependencies

```
Phase 1: Setup
    ↓
Phase 2: Foundational
    ↓
    ├─→ Phase 3: US1 (P1) - Create/Edit Notes ← MVP START
    │       ↓
    ├─→ Phase 4: US2 (P1) - Storage Backends ← MVP COMPLETE
    │
    ├─→ Phase 5: US3 (P2) - Note Linking (independent of US1, US2)
    │
    ├─→ Phase 6: US4 (P2) - File Attachments (independent of US1, US2, US3)
    │
    ├─→ Phase 7: US5 (P3) - Code Snippets (independent of all others)
    │
    └─→ Phase 8: US6 (P3) - Diagrams (independent of all others)
    
Phase 9: Polish (depends on all user stories)
```

**Key Insight**: After Phase 2 (Foundational), most user stories can be implemented in parallel since they're designed to be independent!

### Parallel Execution Opportunities

**Within Phase 2 (Foundational)**: Tasks T016-T026 can run in parallel (different files)

**US1 Tests (Phase 3)**: Tasks T027-T032 can run in parallel (independent test files)

**US1 Implementation**: 
- Parallel: T035, T036, T037 (different services)
- Parallel: T038, T041, T042 (different components)

**US2 Tests (Phase 4)**: Tasks T047-T051 can run in parallel

**US2 Implementation**:
- Parallel: T053, T054 (utilities)
- Parallel: T055, T057, T059 (different adapters)
- Parallel: T063-T066 (different config components)

**US3-US6**: Each story's test tasks can run in parallel within their phase

**Phase 9**: Most tasks (T132-T148) can run in parallel as they're cross-cutting concerns

---

## Implementation Strategy

### MVP Scope (Deploy First)

**Minimum Viable Product consists of:**
- Phase 1: Setup ✓
- Phase 2: Foundational ✓
- Phase 3: User Story 1 (Create/Edit Notes) ✓
- Phase 4: User Story 2 (Storage Backends - at least Local) ✓

**Result**: Users can create, edit, and save markdown notes with live preview to their local filesystem.

**Deploy immediately** after US1 + US2 (Local backend only) are complete and tested!

### Incremental Delivery Plan

1. **MVP Release** (US1 + US2 Local): Basic note-taking with local storage
2. **Release 2** (+ US2 Git): Add Git repository support
3. **Release 3** (+ US2 Drive): Add Google Drive support
4. **Release 4** (+ US3): Add wiki-style linking
5. **Release 5** (+ US4): Add file attachments
6. **Release 6** (+ US5 + US6): Add code snippets and diagrams
7. **Release 7** (+ Phase 9): Polish and cross-cutting features

Each release delivers standalone value and can be deployed independently!

---

## Summary

**Total Tasks**: 152

**Task Breakdown by Phase**:
- Phase 1 (Setup): 14 tasks
- Phase 2 (Foundational): 12 tasks
- Phase 3 (US1): 22 tasks (8 tests + 14 implementation)
- Phase 4 (US2): 23 tasks (6 tests + 17 implementation)
- Phase 5 (US3): 19 tasks (7 tests + 12 implementation)
- Phase 6 (US4): 20 tasks (7 tests + 13 implementation)
- Phase 7 (US5): 12 tasks (4 tests + 8 implementation)
- Phase 8 (US6): 11 tasks (3 tests + 8 implementation)
- Phase 9 (Polish): 21 tasks

**Test Tasks**: 35 (23% of total - following TDD principles)
**Implementation Tasks**: 117 (77% of total)

**Parallel Opportunities**: ~60 tasks marked with [P] can run in parallel

**Independent Stories**: US3, US4, US5, US6 are fully independent and can be developed in any order after foundational work

**MVP Scope**: 48 tasks (Phases 1-4 up to T069)

**Estimated Effort**: 
- MVP: ~2-3 weeks (2 developers)
- Full feature: ~6-8 weeks (2 developers with parallel work)

---

## Validation Checklist

✅ All tasks follow checklist format (- [ ] TaskID [P?] [Story?] Description)  
✅ All implementation tasks include file paths  
✅ Tests written first for all user stories (TDD)  
✅ Tasks organized by user story for independent implementation  
✅ Each user story has independent test criteria  
✅ Dependencies clearly documented  
✅ Parallel opportunities identified  
✅ MVP scope defined (US1 + US2)  
✅ Incremental delivery strategy provided  
✅ Constitution principles followed (TDD, independent stories, 80% coverage)

**Status**: ✅ Ready for implementation - Start with Phase 1!

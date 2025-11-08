# Implementation Plan: Markdown Note-Taking Application

**Branch**: `001-markdown-note-app` | **Date**: 2025-11-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-markdown-note-app/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a lightweight markdown note-taking application with live preview, inline editing, and flexible storage backends (local filesystem, Git repository, Google Drive). The app provides wiki-style note linking, file attachments up to 500MB, syntax-highlighted code snippets, and Mermaid diagram rendering. Uses Vite + Mantine UI framework with TypeScript for type safety and minimal dependencies for a fast, maintainable codebase.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode enabled)  
**Primary Dependencies**: Vite 5.x (build tool), Mantine 7.x (UI framework), minimal additional libraries  
**Storage**: File-based (.md files) with pluggable storage adapters (local filesystem, Git via isomorphic-git or simple-git, Google Drive API)  
**Testing**: Vitest (unit/integration), Playwright (E2E for critical user flows)  
**Target Platform**: Desktop web browsers (Chrome, Firefox, Safari, Edge) with Electron wrapper for desktop app  
**Project Type**: Single-page web application  
**Performance Goals**: <100ms UI interactions, <200ms markdown rendering, <1s search across 10k notes  
**Constraints**: <100MB memory for typical usage, offline-capable with sync queue, client-side only (no backend server)  
**Scale/Scope**: Support 1,000-10,000 notes per user, 500MB max file attachments, works offline-first

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Code Quality First (NON-NEGOTIABLE)
- ✅ **TypeScript Strict Mode**: Enforced via tsconfig.json
- ✅ **Clean Code**: Functions max 50 lines, ESLint configured
- ✅ **Type Safety**: No `any` types without justification
- ✅ **Code Review**: Required before merge
- ✅ **Linting & Formatting**: Prettier + ESLint with auto-format on save
- ✅ **Documentation**: TSDoc for public APIs and complex logic

### II. Test-Driven Development (NON-NEGOTIABLE)
- ✅ **Red-Green-Refactor**: TDD cycle enforced
- ✅ **Tests First**: Written before implementation
- ✅ **Coverage Gates**: 80% minimum, 100% for critical paths
- ✅ **Test Organization**: By user story for independent verification

### III. Independent User Stories (MANDATORY)
- ✅ **Priority-Driven**: 2 P1, 2 P2, 2 P3 stories defined
- ✅ **MVP Slicing**: P1 stories deliver standalone value
- ✅ **Independent Testing**: Each story testable in isolation
- ✅ **Incremental Delivery**: Stories can deploy independently

### IV. Testing Standards (MANDATORY)
- ✅ **Unit Tests**: Vitest for isolated component/function testing
- ✅ **Integration Tests**: Storage adapter integration tests
- ✅ **Contract Tests**: Storage backend contract verification
- ✅ **Performance Tests**: Rendering and search performance assertions

### V. User Experience Consistency (MANDATORY)
- ✅ **Design System**: Mantine UI components for consistency
- ✅ **Accessibility**: WCAG 2.1 AA compliance target
- ✅ **Responsive Design**: Desktop-first, adaptable to various screen sizes
- ✅ **Error Handling**: User-friendly error messages
- ✅ **Loading States**: Indicators for operations >200ms
- ✅ **Feedback**: Immediate visual feedback for all actions

### VI. Performance Requirements (MANDATORY)
- ✅ **Response Time**: <100ms UI interactions, <200ms rendering
- ✅ **Bundle Size**: <200KB gzipped base, lazy-load features
- ✅ **Memory**: <100MB typical usage target
- ✅ **Rendering**: Fast markdown parsing and preview
- ✅ **Monitoring**: Performance tracking in development

### VII. Observability & Debugging (MANDATORY)
- ✅ **Structured Logging**: Console logging with context in dev mode
- ✅ **Error Tracking**: Error boundaries and error capture
- ✅ **Debugging Info**: Verbose logging in development
- ✅ **Audit Trail**: User actions logged for debugging

**GATE STATUS**: ✅ PASS - All constitution principles aligned with plan

## Project Structure

### Documentation (this feature)

```text
specs/001-markdown-note-app/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── storage-adapters.md  # Storage adapter interfaces
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
markdown-note-app/
├── src/
│   ├── components/          # React components (Mantine-based)
│   │   ├── editor/         # Markdown editor with inline editing
│   │   ├── preview/        # Markdown preview renderer
│   │   ├── sidebar/        # Note list and navigation
│   │   ├── settings/       # Settings dialog
│   │   └── common/         # Shared UI components
│   ├── services/           # Business logic
│   │   ├── storage/        # Storage adapter pattern
│   │   │   ├── StorageAdapter.ts      # Base interface
│   │   │   ├── LocalStorageAdapter.ts # Local filesystem
│   │   │   ├── GitStorageAdapter.ts   # Git repository
│   │   │   └── DriveStorageAdapter.ts # Google Drive
│   │   ├── markdown/       # Markdown parsing and rendering
│   │   ├── search/         # Full-text search
│   │   └── linking/        # Wiki-style link resolution
│   ├── models/             # TypeScript types and interfaces
│   │   ├── Note.ts         # Note entity
│   │   ├── Attachment.ts   # File attachment
│   │   ├── Settings.ts     # User settings
│   │   └── Link.ts         # Note link representation
│   ├── hooks/              # React hooks for state management
│   ├── utils/              # Helper functions
│   ├── styles/             # CSS modules
│   ├── App.tsx             # Root component
│   └── main.tsx            # Entry point
├── tests/
│   ├── unit/               # Unit tests for services and utilities
│   ├── integration/        # Integration tests for storage adapters
│   └── e2e/                # Playwright end-to-end tests
├── public/                 # Static assets
├── attachments/            # Default location for uploaded files (configurable)
├── index.html              # HTML entry point
├── vite.config.ts          # Vite configuration
├── vitest.config.ts        # Vitest test configuration
├── tsconfig.json           # TypeScript configuration
├── .eslintrc.json          # ESLint configuration
├── .prettierrc             # Prettier configuration
└── package.json            # Dependencies and scripts
```

**Structure Decision**: Single-page web application structure chosen. Frontend-only architecture with no backend server - all storage operations happen client-side through storage adapters. Vite provides fast development builds and optimized production bundles. Mantine UI components ensure consistent design. TypeScript strict mode enforces type safety. Tests organized by type (unit, integration, e2e) to support the TDD workflow.

## Complexity Tracking

> **No complexity violations detected**

All design decisions align with constitution principles:
- Single project structure (not exceeding complexity limits)
- Storage adapter pattern justified for pluggable backend support
- Minimal dependencies (Vite + Mantine + essential libraries only)
- Client-side architecture avoids unnecessary server complexity
- TypeScript strict mode enforces code quality from the start

---

## Phase 0: Research & Technology Selection ✅ COMPLETE

**Status**: ✅ Complete - All research documented in [research.md](./research.md)

**Key Decisions**:
- **Markdown Rendering**: remark + react-markdown for extensible parsing
- **Inline Editing**: Custom contentEditable with block-level editing
- **Syntax Highlighting**: react-syntax-highlighter with Prism
- **Diagrams**: Mermaid official library
- **File Storage**: File System Access API (web) + Electron fs (desktop)
- **Storage Adapters**: Abstract interface with Local, Git, Drive implementations
- **Search**: Fuse.js for client-side fuzzy search
- **Wiki Links**: Custom remark plugin for `[[Note Title]]` syntax
- **Auto-Save**: Debounced (2s) with optimistic UI
- **Testing**: Vitest (unit/integration) + Playwright (E2E)
- **State Management**: React Context + hooks

**Outputs**:
- ✅ [research.md](./research.md) - Comprehensive technology research with rationale

---

## Phase 1: Data Model & Contracts ✅ COMPLETE

**Status**: ✅ Complete - All design artifacts created

**Artifacts Created**:
1. ✅ [data-model.md](./data-model.md) - Entity definitions, relationships, validation rules
   - Note entity with frontmatter format
   - Attachment entity with human-readable storage
   - NoteLink entity for wiki-style linking
   - StorageBackend configuration
   - UserSettings with keyboard shortcuts
   
2. ✅ [contracts/storage-adapters.md](./contracts/storage-adapters.md) - Storage adapter interfaces
   - StorageAdapter base interface
   - LocalStorageAdapter implementation requirements
   - GitStorageAdapter implementation requirements
   - GoogleDriveStorageAdapter implementation requirements
   - Comprehensive error types
   - Performance requirements
   - Testing contracts

3. ✅ [quickstart.md](./quickstart.md) - Development environment setup
   - Prerequisites and setup instructions
   - TDD workflow guide
   - Common development tasks
   - Debugging and troubleshooting
   - npm scripts reference

**Agent Context Updated**:
- ✅ GitHub Copilot context file updated with technology stack

**Constitution Re-Check**: ✅ PASS
- All principles maintained in design
- Data model supports independent user stories
- Storage adapters enable testability
- Clear interfaces support TDD workflow

---

## Phase 2: Task Generation (Next Step)

**Status**: ⏳ Pending - Run `/speckit.tasks` to generate implementation tasks

The next phase will break down the implementation into specific, testable tasks organized by user story:
- P1 User Stories: Create/Edit Notes, Storage Backend Selection
- P2 User Stories: Note Linking, File Attachments
- P3 User Stories: Code Snippets, Diagrams

Each task will include:
- Clear description with file paths
- Test requirements (write first!)
- Dependencies on other tasks
- Parallel execution opportunities

---

## Summary

✅ **Planning Phase Complete** - Ready for implementation

**Branch**: `001-markdown-note-app`  
**Generated Artifacts**:
1. [plan.md](./plan.md) - This implementation plan
2. [research.md](./research.md) - Technology research and decisions
3. [data-model.md](./data-model.md) - Entity definitions and relationships
4. [contracts/storage-adapters.md](./contracts/storage-adapters.md) - Storage adapter interfaces
5. [quickstart.md](./quickstart.md) - Development setup guide

**Key Metrics**:
- User Stories: 6 (2 P1, 2 P2, 2 P3)
- Functional Requirements: 49
- Success Criteria: 14 measurable outcomes
- Technology Stack: TypeScript + Vite + Mantine (minimal dependencies)
- Architecture: Client-side SPA with pluggable storage adapters
- Testing Strategy: TDD with Vitest + Playwright, 80% coverage target

**Next Command**: `/speckit.tasks` to generate implementation task list

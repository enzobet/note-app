# Research: Markdown Note-Taking Application

**Feature**: 001-markdown-note-app  
**Date**: 2025-11-08  
**Purpose**: Technology research and best practices for implementation

## Executive Summary

This research covers technology selection for a TypeScript-based markdown note-taking application using Vite + Mantine. Key findings support a client-side architecture with pluggable storage adapters, minimal dependencies, and proven libraries for markdown rendering, syntax highlighting, and diagram support.

---

## 1. Markdown Parsing and Rendering

### Decision: Use `remark` + `react-markdown` for rendering

**Rationale**:
- **remark**: Industry-standard markdown parser with extensive plugin ecosystem
- **react-markdown**: React component for rendering markdown with full control over output
- **Mature & Well-Maintained**: Both libraries actively maintained with large communities
- **Extensible**: Plugin architecture supports custom syntax (wiki links, diagrams)
- **Type-Safe**: Full TypeScript support
- **Performance**: Efficient parsing with virtual DOM diffing

**Alternatives Considered**:
- **marked**: Simpler but less extensible, limited plugin ecosystem
- **markdown-it**: Good but not React-native, requires custom React wrapper
- **unified/rehype**: More complex setup, overkill for our needs

**Implementation Notes**:
- Use `remark-gfm` plugin for GitHub Flavored Markdown (tables, task lists)
- Use `remark-wiki-link` or custom plugin for `[[Note Title]]` syntax
- Use `rehype-sanitize` for XSS protection on rendered HTML

---

## 2. Inline Editing Implementation

### Decision: Custom contentEditable approach with prosemirror-like block selection

**Rationale**:
- **Granular Control**: Click-to-edit specific blocks (paragraphs, headings, lists)
- **Hybrid View**: Rendered preview with inline edit mode per block
- **Performance**: Only re-render edited block, not entire document
- **User Experience**: Seamless transition between read and edit modes

**Alternatives Considered**:
- **Full WYSIWYG Editor (TipTap, ProseMirror)**: Too heavy, hides markdown syntax
- **Split-pane Editor**: Requires more screen space, not inline
- **Monaco Editor**: Excellent for code, overkill for simple markdown blocks

**Implementation Approach**:
1. Render markdown to React components with click handlers
2. Track editing state per block (paragraph, heading, code block)
3. On click, swap rendered block with textarea containing raw markdown
4. On blur/Escape, re-render markdown for that block
5. Use React state to manage which block is currently editing

---

## 3. Syntax Highlighting for Code Blocks

### Decision: Use `react-syntax-highlighter` with `prism-react-renderer`

**Rationale**:
- **react-syntax-highlighter**: Popular React wrapper for Prism/Highlight.js
- **Wide Language Support**: Covers all required languages (JS, Python, TypeScript, etc.)
- **Theme Support**: Easy light/dark theme switching
- **Performance**: Lazy-loaded language definitions
- **Bundle Size**: Tree-shakeable, only include needed languages

**Alternatives Considered**:
- **Highlight.js directly**: Requires manual React integration
- **Shiki**: Beautiful but larger bundle size, slower initialization
- **Monaco Editor**: Too heavy for code snippets display

**Implementation Notes**:
- Use Prism for smaller bundle size vs Highlight.js
- Lazy-load language definitions to reduce initial bundle
- Provide "Copy Code" button using Clipboard API
- Support line numbers via plugin or custom wrapper

---

## 4. Diagram Rendering (Mermaid)

### Decision: Use `mermaid` official library with React wrapper

**Rationale**:
- **Official Support**: Maintained by Mermaid team
- **Comprehensive**: Supports flowcharts, sequence, class, ER, gantt diagrams
- **Client-Side Rendering**: No server required, renders in browser
- **Active Development**: Regular updates and bug fixes

**Alternatives Considered**:
- **PlantUML**: Requires server-side rendering or Java runtime
- **Graphviz**: Limited diagram types, complex syntax
- **D3.js custom**: Too much effort, reinventing the wheel

**Implementation Approach**:
- Use `mermaid` npm package (v10+)
- Detect ` ```mermaid` code blocks during markdown rendering
- Render diagrams in `<div>` with unique IDs
- Handle errors gracefully with fallback to code block display
- Click diagram to edit underlying Mermaid code

---

## 5. File Upload and Attachment Handling

### Decision: File System Access API (for web) + Electron fs (for desktop)

**Rationale**:
- **File System Access API**: Modern browser API for file read/write access
- **Electron Integration**: Provides full filesystem access for desktop app
- **Human-Readable Names**: Store files with original names in configurable location
- **Relative Paths**: Use markdown-relative paths for portability

**Alternatives Considered**:
- **IndexedDB for storage**: Not human-readable, hard to access externally
- **Base64 encoding in markdown**: Bloats file size, unreadable
- **External CDN**: Requires internet, loses offline capability

**Storage Strategy**:
- Default: `attachments/` folder relative to notes location
- Configurable via settings (e.g., `notes/assets/`, `files/`, custom path)
- Filename format: `{original-name}-{timestamp}.{ext}` to avoid conflicts
- Maximum 500MB per file (as specified)
- Supported formats: Images (PNG, JPG, GIF, SVG, WebP), PDFs, any other files

**Markdown Syntax**:
```markdown
![Image Alt Text](attachments/screenshot-20231108-143022.png)
[Document.pdf](attachments/report-20231108-143022.pdf)
```

---

## 6. Storage Adapter Pattern

### Decision: Abstract StorageAdapter interface with concrete implementations

**Rationale**:
- **Pluggable Backends**: Easy to add new storage types
- **Testability**: Mock storage in tests
- **Separation of Concerns**: Business logic independent of storage
- **User Choice**: Switch backends without code changes

**Interface Design**:
```typescript
interface StorageAdapter {
  // Note operations
  listNotes(): Promise<NoteMetadata[]>;
  readNote(path: string): Promise<Note>;
  writeNote(note: Note): Promise<void>;
  deleteNote(path: string): Promise<void>;
  
  // File operations
  uploadFile(file: File, targetPath: string): Promise<string>;
  readFile(path: string): Promise<Blob>;
  
  // Search
  searchNotes(query: string): Promise<NoteMetadata[]>;
  
  // Metadata
  getMetadata(): Promise<StorageMetadata>;
}
```

**Implementations**:

#### 6.1 LocalStorageAdapter
- **Technology**: File System Access API (web) / Electron fs module (desktop)
- **Read/Write**: Direct filesystem operations
- **Search**: In-memory full-text search using Fuse.js or simple string matching
- **Sync**: Not applicable (local only)

#### 6.2 GitStorageAdapter
- **Technology**: `isomorphic-git` for browser, `simple-git` for Electron
- **Read/Write**: Write to local git repo, commit changes
- **Commit Strategy**: Auto-commit on save with timestamp
- **Sync**: Optional push/pull via user action
- **Conflict Resolution**: Detect conflicts, show diff, let user resolve

**Alternatives Considered**:
- **nodegit**: Native bindings, not browser-compatible
- **git-js**: Unmaintained
- **dugite**: Electron-only, requires Git binary

#### 6.3 DriveStorageAdapter
- **Technology**: Google Drive API v3 with OAuth2 authentication
- **Read/Write**: Drive Files API for CRUD operations
- **Folder Structure**: Create "Notes" folder in user's Drive
- **Sync Strategy**: Periodic sync + manual sync button
- **Offline Mode**: Cache locally, queue operations, sync when online
- **Conflict Resolution**: Last-write-wins or show conflict UI

**Implementation Notes**:
- Use `gapi-script` or Google API Client for authentication
- Store refresh token securely (Electron: OS keychain, Web: localStorage with warning)
- Implement exponential backoff for rate limiting

---

## 7. Full-Text Search

### Decision: Client-side search with `fuse.js` for fuzzy matching

**Rationale**:
- **Offline-First**: No server required
- **Fuzzy Matching**: Tolerant of typos, better UX
- **Lightweight**: <10KB gzipped
- **Fast**: Handles 10k notes easily
- **Configurable**: Control search threshold, keys, weights

**Alternatives Considered**:
- **MiniSearch**: Good but less popular, smaller community
- **Lunr.js**: More complex API, larger bundle
- **Custom regex**: Fast but no fuzzy matching or ranking

**Implementation**:
- Index note title, content, tags
- Search on keystroke with debouncing (300ms)
- Highlight matches in results
- Show previews with context around match

---

## 8. Wiki-Style Note Linking

### Decision: Custom remark plugin for `[[Note Title]]` syntax

**Rationale**:
- **Standard Syntax**: Familiar from Obsidian, Roam Research, Wikipedia
- **Parse Time**: Resolve links during markdown parsing
- **Bidirectional**: Track backlinks automatically
- **Create on Click**: Generate new notes from broken links

**Implementation Approach**:
1. **Parse Phase**: Custom remark plugin detects `[[...]]` syntax
2. **Resolve Phase**: Look up note by title (fuzzy match if needed)
3. **Render Phase**: Render as `<a>` tag with click handler
4. **Navigation**: React Router or state management for in-app navigation
5. **Backlinks**: Index all links, query reverse to show backlinks
6. **Auto-Update**: On rename, parse all notes and update link text

**Link Resolution**:
- Match by exact title first
- Fallback to filename without extension
- Fuzzy match if close enough (edit distance)
- Create new note if no match (user confirms)

---

## 9. Auto-Save and Conflict Handling

### Decision: Debounced auto-save with optimistic UI updates

**Rationale**:
- **Better UX**: No "Save" button needed for most operations
- **Data Safety**: Reduced risk of losing work
- **Performance**: Debouncing prevents excessive writes

**Implementation**:
- Auto-save after 2 seconds of inactivity (configurable)
- Show "Saving..." indicator during save operation
- Show "Saved" confirmation briefly
- Manual save via Ctrl+S or Cmd+S for immediate persistence

**Conflict Handling**:
- Detect external file changes via file watcher (Electron) or periodic polling (web)
- Show warning if note modified externally while editing
- Options: Keep local changes, Use external changes, Merge manually
- Store backup of current version before overwriting

---

## 10. TypeScript Configuration

### Decision: Strict mode with comprehensive type checking

**Rationale**:
- **Type Safety**: Catch errors at compile time
- **Better IDE Support**: Autocomplete, refactoring, inline docs
- **Constitution Compliance**: Enforces code quality principle

**tsconfig.json settings**:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "skipLibCheck": true,
    "jsx": "react-jsx"
  }
}
```

---

## 11. Testing Strategy

### Decision: Vitest (unit/integration) + Playwright (E2E)

**Rationale**:
- **Vitest**: Fast, Vite-native, Jest-compatible API, built-in TypeScript support
- **Playwright**: Reliable cross-browser E2E testing, great debugging tools
- **TDD-Friendly**: Fast test execution enables red-green-refactor cycle

**Test Organization**:
```
tests/
├── unit/
│   ├── services/        # Storage adapters, markdown, search
│   ├── utils/           # Helper functions
│   └── hooks/           # React hooks
├── integration/
│   ├── storage/         # Storage adapter integration tests
│   └── linking/         # Note linking and backlinks
└── e2e/
    ├── note-editing.spec.ts      # P1: Create and edit notes
    ├── storage-backends.spec.ts  # P1: Storage selection
    ├── note-linking.spec.ts      # P2: Wiki links
    └── file-uploads.spec.ts      # P2: Attachments
```

**Coverage Targets**:
- Overall: 80% minimum
- Critical paths (note save, storage adapters): 100%
- UI components: 70% (focus on logic, not styling)

---

## 12. Build and Development Tools

### Decision: Vite + ESLint + Prettier

**Rationale**:
- **Vite**: Fast HMR, optimized builds, native ESM support
- **ESLint**: Enforces code quality rules
- **Prettier**: Consistent code formatting

**Vite Configuration**:
- Development: Fast HMR, source maps
- Production: Code splitting, tree shaking, minification
- Bundle analysis to keep size <200KB gzipped base

**ESLint Rules**:
- Extend: `eslint:recommended`, `@typescript-eslint/recommended`
- Custom rules: Max function length (50 lines), no `any` without comment
- Import sorting, consistent naming conventions

**Prettier Configuration**:
- Single quotes, 2-space indent, trailing commas
- Auto-format on save via editor integration

---

## 13. State Management

### Decision: React Context + hooks for global state, local state for components

**Rationale**:
- **Simple**: No need for Redux/MobX complexity
- **Type-Safe**: TypeScript context types
- **Performant**: Selective re-renders with React.memo and useMemo
- **Testable**: Easy to mock context in tests

**State Structure**:
- **NotesContext**: Current notes list, active note, search results
- **SettingsContext**: User preferences, storage backend config
- **EditorContext**: Editor state, autosave status, undo/redo

**Persistence**:
- Settings saved to localStorage (web) or config file (Electron)
- Notes persisted via storage adapter
- Editor state ephemeral (cleared on note close)

---

## 14. Performance Optimization

### Strategies:
1. **Lazy Loading**: Code-split routes and heavy features (diagrams, syntax highlighting)
2. **Virtualization**: Virtual scrolling for large note lists (react-window)
3. **Debouncing**: Search input, auto-save operations
4. **Memoization**: React.memo for expensive components, useMemo for computed values
5. **Web Workers**: Offload search indexing, large file processing to background thread
6. **Bundle Optimization**: Tree shaking, minification, dynamic imports

### Monitoring:
- Lighthouse CI in development
- Performance marks for critical operations
- Bundle size tracking in CI/CD

---

## 15. Accessibility (WCAG 2.1 AA)

### Requirements:
- **Keyboard Navigation**: Full keyboard support (Tab, Arrow keys, shortcuts)
- **Screen Reader**: ARIA labels, semantic HTML, alt text for images
- **Color Contrast**: Minimum 4.5:1 for normal text, 3:1 for large text
- **Focus Indicators**: Visible focus outlines
- **Error Messages**: Descriptive, programmatically associated with inputs

### Mantine Built-In:
- Mantine components include accessibility by default
- Focus management, ARIA attributes, keyboard support
- Still need to verify and test with screen readers

---

## Technology Stack Summary

| Category | Technology | Version | Rationale |
|----------|-----------|---------|-----------|
| Build Tool | Vite | 5.x | Fast development, optimized builds |
| UI Framework | Mantine | 7.x | Consistent components, accessible by default |
| Language | TypeScript | 5.x | Type safety, better DX |
| Markdown Parsing | remark + react-markdown | Latest | Extensible, mature, React-friendly |
| Syntax Highlighting | react-syntax-highlighter | Latest | Wide language support, themeable |
| Diagrams | mermaid | 10.x | Official library, comprehensive |
| Fuzzy Search | fuse.js | 7.x | Fast, fuzzy matching, small bundle |
| Git Integration | isomorphic-git | Latest | Browser-compatible Git operations |
| Google Drive API | gapi-script | Latest | Official Google API client |
| Testing (Unit) | Vitest | Latest | Fast, Vite-native, Jest-compatible |
| Testing (E2E) | Playwright | Latest | Reliable, cross-browser, great DX |
| Linting | ESLint | 8.x | Code quality enforcement |
| Formatting | Prettier | 3.x | Consistent code style |

---

## Next Steps

1. ✅ Research complete - all technology decisions documented
2. → Proceed to Phase 1: Create data-model.md
3. → Proceed to Phase 1: Create contracts/storage-adapters.md
4. → Proceed to Phase 1: Create quickstart.md
5. → Update agent context with technology stack

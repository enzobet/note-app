# Quickstart Guide: Markdown Note-Taking Application

**Feature**: 001-markdown-note-app  
**Date**: 2025-11-08  
**Purpose**: Development environment setup and getting started guide

---

## Prerequisites

### Required Software

- **Node.js**: v18.x or higher (LTS recommended)
- **npm**: v9.x or higher (comes with Node.js)
- **Git**: v2.30 or higher (for version control and Git storage adapter)
- **Code Editor**: VS Code recommended (with extensions below)

### Recommended VS Code Extensions

- **ESLint** (`dbaeumer.vscode-eslint`) - Linting
- **Prettier** (`esbenp.prettier-vscode`) - Code formatting
- **TypeScript Vue Plugin** - TypeScript support
- **Vitest** (`ZixuanChen.vitest-explorer`) - Test runner integration
- **Error Lens** (`usernamehw.errorlens`) - Inline error display

---

## Initial Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd note-app
git checkout 001-markdown-note-app
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- **Vite** - Build tool and dev server
- **React** - UI framework
- **Mantine** - UI component library
- **TypeScript** - Type safety
- **Vitest** - Testing framework
- **ESLint/Prettier** - Code quality tools
- **Additional libraries** - See `package.json` for full list

### 3. Environment Configuration

Create `.env` file in project root (optional, for future Google Drive integration):

```env
# Google Drive API (leave empty for now, will be configured later)
VITE_GOOGLE_CLIENT_ID=
VITE_GOOGLE_API_KEY=

# Development settings
VITE_DEV_PORT=5173
VITE_ENABLE_DEBUG_LOGS=true
```

### 4. Verify Setup

Run the development server:

```bash
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

Open browser to `http://localhost:5173/` - you should see the app (even if empty initially).

---

## Project Structure Overview

```
markdown-note-app/
├── src/                      # Source code
│   ├── components/          # React components
│   ├── services/            # Business logic
│   ├── models/              # TypeScript types
│   ├── hooks/               # Custom React hooks
│   ├── utils/               # Helper functions
│   ├── App.tsx              # Root component
│   └── main.tsx             # Entry point
├── tests/                   # Test files
│   ├── unit/               # Unit tests
│   ├── integration/        # Integration tests
│   └── e2e/                # End-to-end tests
├── public/                 # Static assets
├── specs/                  # Feature specifications
├── vite.config.ts          # Vite configuration
├── vitest.config.ts        # Vitest configuration
├── tsconfig.json           # TypeScript configuration
├── .eslintrc.json          # ESLint rules
├── .prettierrc             # Prettier configuration
└── package.json            # Dependencies and scripts
```

---

## Development Workflow

### Running the Dev Server

```bash
npm run dev
```

- Hot Module Replacement (HMR) enabled
- Automatic browser refresh on file changes
- Source maps for debugging
- Fast rebuild times

### Running Tests

#### All Tests
```bash
npm test
```

#### Watch Mode (TDD)
```bash
npm run test:watch
```

#### Specific Test File
```bash
npm test src/services/storage/LocalStorageAdapter.test.ts
```

#### Coverage Report
```bash
npm run test:coverage
```

Target: 80% overall coverage, 100% for critical paths

### Linting and Formatting

#### Check for Lint Errors
```bash
npm run lint
```

#### Auto-fix Lint Errors
```bash
npm run lint:fix
```

#### Format Code
```bash
npm run format
```

VS Code users: Enable "Format on Save" in settings for automatic formatting.

### Type Checking

```bash
npm run typecheck
```

Runs TypeScript compiler without emitting files to catch type errors.

### Building for Production

```bash
npm run build
```

Output: `dist/` folder with optimized production bundle

#### Preview Production Build
```bash
npm run preview
```

---

## TDD Workflow (Red-Green-Refactor)

### Step 1: RED - Write Failing Test

Example: Testing LocalStorageAdapter

```typescript
// tests/unit/services/storage/LocalStorageAdapter.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { LocalStorageAdapter } from '@/services/storage/LocalStorageAdapter';

describe('LocalStorageAdapter', () => {
  let adapter: LocalStorageAdapter;

  beforeEach(() => {
    adapter = new LocalStorageAdapter();
  });

  it('should create a new note', async () => {
    const note = {
      id: '123',
      title: 'Test Note',
      content: '# Hello World',
      createdAt: new Date(),
      updatedAt: new Date(),
      filePath: 'test-note.md',
      tags: [],
      attachments: [],
      links: []
    };

    const result = await adapter.writeNote(note);
    
    expect(result.id).toBe('123');
    expect(result.title).toBe('Test Note');
  });
});
```

Run test - it should **FAIL** (RED):
```bash
npm test LocalStorageAdapter.test.ts
```

### Step 2: GREEN - Write Minimal Implementation

```typescript
// src/services/storage/LocalStorageAdapter.ts
export class LocalStorageAdapter implements StorageAdapter {
  async writeNote(note: Note): Promise<Note> {
    // Minimal implementation to make test pass
    return note;
  }
}
```

Run test - it should **PASS** (GREEN):
```bash
npm test LocalStorageAdapter.test.ts
```

### Step 3: REFACTOR - Improve Code Quality

```typescript
export class LocalStorageAdapter implements StorageAdapter {
  private notesDir: string;

  async writeNote(note: Note): Promise<Note> {
    // Improved implementation
    const filePath = this.getNoteFilePath(note);
    const content = this.serializeNote(note);
    await this.writeFile(filePath, content);
    return note;
  }

  private getNoteFilePath(note: Note): string {
    // Helper method
  }

  private serializeNote(note: Note): string {
    // Serialization logic
  }
}
```

Run tests again - should still **PASS** after refactoring.

---

## Common Development Tasks

### Creating a New Component

1. Create component file: `src/components/editor/MarkdownEditor.tsx`
2. Create test file: `tests/unit/components/editor/MarkdownEditor.test.tsx`
3. Write failing test (RED)
4. Implement component (GREEN)
5. Refactor if needed

Template:
```typescript
import { FC } from 'react';

interface MarkdownEditorProps {
  content: string;
  onChange: (content: string) => void;
}

export const MarkdownEditor: FC<MarkdownEditorProps> = ({ content, onChange }) => {
  return (
    <textarea
      value={content}
      onChange={(e) => onChange(e.target.value)}
    />
  );
};
```

### Creating a New Service

1. Define interface in `src/services/<category>/<Service>.ts`
2. Create test file: `tests/unit/services/<category>/<Service>.test.ts`
3. Follow TDD workflow (RED-GREEN-REFACTOR)

### Adding a New Type

1. Add to `src/models/<Entity>.ts`
2. Export from `src/models/index.ts`
3. Use strict TypeScript typing (no `any`)

---

## Debugging

### Browser DevTools

- Open DevTools: F12 or Ctrl+Shift+I (Cmd+Opt+I on Mac)
- Sources tab: Set breakpoints in TypeScript files
- Console tab: View logs and errors
- Network tab: Monitor file requests (attachments)

### VS Code Debugger

1. Set breakpoints in code (click left gutter)
2. Run "Debug: Attach to Chrome" configuration
3. Navigate to app in Chrome
4. Breakpoints will pause execution

### Debug Logs

Enable verbose logging:
```typescript
// src/utils/logger.ts
const DEBUG = import.meta.env.VITE_ENABLE_DEBUG_LOGS === 'true';

export const logger = {
  debug: (...args: any[]) => {
    if (DEBUG) console.debug('[DEBUG]', ...args);
  },
  info: (...args: any[]) => console.info('[INFO]', ...args),
  warn: (...args: any[]) => console.warn('[WARN]', ...args),
  error: (...args: any[]) => console.error('[ERROR]', ...args),
};
```

---

## Troubleshooting

### Port 5173 Already in Use

```bash
# Kill process using port
lsof -ti:5173 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :5173   # Windows (then use taskkill)

# Or use different port
npm run dev -- --port 3000
```

### TypeScript Errors After Install

```bash
# Restart TypeScript server in VS Code
Ctrl+Shift+P → "TypeScript: Restart TS Server"

# Or rebuild
npm run typecheck
```

### Tests Failing After Dependency Update

```bash
# Clear cache
npm run test:clear-cache

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Module Not Found Errors

Check import paths use aliases:
```typescript
// ✅ Good
import { Note } from '@/models';

// ❌ Bad
import { Note } from '../../../models';
```

Alias configured in `vite.config.ts`:
```typescript
resolve: {
  alias: {
    '@': path.resolve(__dirname, './src'),
  },
},
```

---

## Git Workflow

### Creating a Feature Branch

```bash
git checkout -b feature/inline-editing
```

### Committing Changes

```bash
# Stage changes
git add src/components/editor/

# Commit with conventional commit message
git commit -m "feat(editor): add inline editing support"
```

Commit message format:
- `feat:` - New feature
- `fix:` - Bug fix
- `test:` - Test changes
- `refactor:` - Code refactoring
- `docs:` - Documentation
- `style:` - Formatting
- `chore:` - Build/tooling

### Before Pushing

```bash
# Run full check
npm run lint
npm run typecheck
npm test
npm run build

# If all pass, push
git push origin feature/inline-editing
```

---

## Performance Monitoring

### Bundle Size Analysis

```bash
npm run build
npm run analyze
```

Opens bundle analyzer showing size breakdown.

Target: Base bundle <200KB gzipped

### Lighthouse Audit

```bash
# Build first
npm run build
npm run preview

# In Chrome DevTools → Lighthouse tab → Run audit
```

Targets:
- Performance: >90
- Accessibility: >90
- Best Practices: >90

### Performance Profiling

Use React DevTools Profiler:
1. Install React DevTools browser extension
2. Open DevTools → Profiler tab
3. Click record
4. Interact with app
5. Stop recording
6. Analyze render times

---

## Useful npm Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Generate coverage report |
| `npm run lint` | Check for lint errors |
| `npm run lint:fix` | Auto-fix lint errors |
| `npm run format` | Format code with Prettier |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run analyze` | Analyze bundle size |

---

## Resources

### Documentation

- **Vite**: https://vitejs.dev/
- **React**: https://react.dev/
- **Mantine**: https://mantine.dev/
- **Vitest**: https://vitest.dev/
- **TypeScript**: https://www.typescriptlang.org/docs/

### Markdown Libraries

- **remark**: https://github.com/remarkjs/remark
- **react-markdown**: https://github.com/remarkjs/react-markdown
- **Mermaid**: https://mermaid.js.org/

### Learning Resources

- TDD with Vitest: https://vitest.dev/guide/
- React Testing: https://testing-library.com/docs/react-testing-library/intro/
- TypeScript Handbook: https://www.typescriptlang.org/docs/handbook/

---

## Next Steps

1. ✅ Development environment set up
2. → Familiarize yourself with project structure
3. → Review constitution principles (`./specify/memory/constitution.md`)
4. → Read feature specification (`./specs/001-markdown-note-app/spec.md`)
5. → Start with User Story 1 (P1): Create and Edit Notes
6. → Follow TDD workflow: Write tests first, then implement

**Ready to code!** 🚀

For task breakdown, run: `/speckit.tasks`

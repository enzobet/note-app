# Note App

A lightweight markdown note-taking application with live preview and flexible storage backends.

## Features

- 📝 Markdown editing with live preview
- ✍️ Inline editing capability
- 🔗 Wiki-style note linking
- 📎 File attachments (up to 500MB)
- 💻 Syntax-highlighted code snippets
- 📊 Mermaid diagram rendering
- 💾 Flexible storage backends (Local, Git, Google Drive)

## Tech Stack

- **Framework**: React 18 + TypeScript 5.x (strict mode)
- **Build Tool**: Vite 5.x
- **UI Library**: Mantine 7.x
- **Testing**: Vitest + React Testing Library
- **Markdown**: remark + react-markdown with GFM support

## Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Format code
npm run format
```

### Project Structure

```
src/
  ├── components/     # React components
  ├── services/       # Business logic and external services
  ├── models/         # TypeScript interfaces and types
  ├── hooks/          # Custom React hooks
  ├── utils/          # Utility functions
  └── styles/         # Global styles

tests/
  ├── unit/          # Unit tests
  ├── integration/   # Integration tests
  └── e2e/           # End-to-end tests
```

## Known Issues

- The project directory is mounted with `noexec` flag, which prevents direct execution of binaries like esbuild. Dependencies are installed with `--ignore-scripts` flag. This doesn't affect the development workflow as Vite runs through Node.js.

## License

MIT

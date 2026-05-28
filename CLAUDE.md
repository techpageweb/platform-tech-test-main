# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Setup (first time)
cp .env.example .env
npm install

# Development
npm run start-backend      # Express API on port 5003 (nodemon, auto-restarts)
npm run start-frontend     # Vite dev server on port 3000

# Testing
npm run test:run           # Run all tests once
npm test                   # Run tests in watch mode
npm run test:coverage      # Run with coverage report

# Run a single test file
npx vitest run backend/src/__tests__/submit.test.js
npx vitest run frontend/src/__tests__/App.test.jsx

# Linting
npm run lint               # Report all violations
npm run lint:fix           # Auto-fix all fixable violations
```

A `/lint` Claude Code skill is available that runs linting, auto-fixes, diffs the changes, and reports any remaining manual fixes.

## Architecture

The project is a Node.js monorepo with a single `package.json` at the root. Both processes share the same `node_modules`. The `.env` file at the root is read by both processes — `BACKEND_PORT` and `FRONTEND_PORT`.

### Backend (`backend/src/`)

- **`app.js`** — exports the Express `app` and `uploadsDir`. All middleware, routes, and error handling live here. Kept separate from the entry point so tests can import the app without starting a server.
- **`index.js`** — entry point only. Loads dotenv and calls `app.listen()`.
- **`uploads/`** — file upload destination. Created automatically on startup. The directory is tracked in git via `.gitkeep`; uploaded files are git-ignored.

The single route `POST /api/submit` runs three middleware in sequence: `upload.single('file')` (multer), `fieldValidators` (express-validator array), then the route handler. Multer errors (wrong type, oversized) are caught by a dedicated error handler middleware and returned as `400`. Validation errors are returned as `422` with an `errors` array using express-validator's `path`/`msg` shape. The frontend maps this array back to per-field errors by `path`.

### Frontend (`frontend/src/`)

- **`App.jsx`** — owns all form state. Contains `validateFields()` which mirrors the backend validation rules exactly (required, min/max length, file type/size). On submit, fields are appended to a `FormData` object — the `Content-Type` header is intentionally omitted so the browser sets the multipart boundary automatically.
- **`components/DropZone.jsx`** — self-contained drag-and-drop file picker. Maintains its own `isDragging` state; surfaces visual feedback via three CSS state classes (default / dragging / file-selected / error). Forwards click events to a hidden `<input type="file">` via a ref. All props are declared with PropTypes.
- **`css/index.css`** — single `@import "tailwindcss"` plus custom `@keyframes` (`fadeIn`, `slideUp`) registered via `@theme`.

The Vite dev server proxies `/api/*` to the backend (`BACKEND_PORT`), so the frontend and API share one origin in development.

### Testing

Backend tests use **supertest** against the exported `app` directly (no live server). Frontend component tests use `// @vitest-environment jsdom` at the top of each file to switch from the default Node environment. `globals: true` in `vitest.config.js` enables `@testing-library/react`'s automatic DOM cleanup between tests.

### ESLint

Two override blocks in `.eslintrc.cjs`: `airbnb-base` for `backend/**/*.js` (requires `.js` extensions on relative imports — Node.js ESM rule) and `airbnb` + `airbnb/hooks` for `frontend/**/*.{js,jsx}` (extensions off — Vite resolves them). The file uses `.cjs` because the project has `"type": "module"`. A third override for `**/__tests__/**` allows importing devDependencies. `eslint-plugin-react-hooks` is installed at v7 and pinned via `package.json` `overrides` to avoid a peer dependency conflict with `eslint-config-airbnb`.

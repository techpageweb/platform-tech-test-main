# Technical Documentation

## Backend

### Multer v2
Multer is a standard middleware for handling `multipart/form-data` in Express. It integrates directly into the middleware chain and handles streaming file data to disk without buffering the entire upload in memory.

### express-validator
express-validator was chosen for server-side input validation because it integrates directly into the Express middleware chain as an array of validators applied before the route handler runs.

It was preferred over manual validation or alternatives like Joi because it chains rules in a readable format (`.trim().notEmpty().isLength()`), handles sanitisation (`.trim()`) in the same pass, and produces a structured errors array that maps cleanly to per-field error messages on the frontend. The same field names and constraints are mirrored in the client-side `validateFields` function so users get immediate inline feedback without a network round trip, with the backend acting as the authoritative backstop.

### supertest
supertest is used in the backend test suite to make HTTP requests against the Express app without starting a real server. It accepts the app directly and handles binding and teardown internally, keeping tests fast and self-contained. It was chosen over alternatives such as `node-fetch` + a live server because it requires no port management and integrates cleanly with Vitest's async test model.

---

## Frontend

### FormData instead of JSON for form submission
The original form submitted field values as a JSON body with `Content-Type: application/json`. This was changed to `FormData` with no explicit `Content-Type` header when file upload was added.

The browser must encode file data in `multipart/form-data` format, which includes a unique boundary string between each part. Setting `Content-Type: application/json` manually would override this and break the upload. By omitting the header entirely, the browser sets `Content-Type: multipart/form-data; boundary=...` automatically with the correct boundary. Text fields are appended to the same `FormData` object alongside the file, so the entire submission travels in one request.

### prop-types
prop-types provides runtime type checking for React component props. It was added to satisfy Airbnb's `react/prop-types` linting rule, which requires all props to be declared with their expected types.

### Tailwind CSS v4
Tailwind provides a utility-first approach to styling that keeps styles co-located with markup, avoids naming collisions, and produces a small production CSS bundle by purging unused classes at build time.

Version 4 was chosen specifically because it ships a dedicated Vite plugin (`@tailwindcss/vite`) that replaces the PostCSS pipeline entirely. This means no `tailwind.config.js`, no `postcss.config.js`, and no separate PostCSS dependency — the plugin wires everything up automatically. Custom animations and theme tokens are declared directly in CSS using `@theme`, keeping configuration in one place.

### @tailwindcss/vite
The official Tailwind v4 Vite plugin. Handles CSS processing inside Vite's own transform pipeline rather than as a PostCSS plugin, which is faster and requires less configuration than the v3 setup.

---

## Project

### Vitest
Vitest is the test runner for both backend and frontend tests. It was chosen over Jest because it is built on top of Vite and shares its transform pipeline, meaning the same ES module and JSX configuration used in development works in tests without additional setup.

The test suite is split into two environments. Backend tests run in the default Node.js environment. Frontend component tests declare `// @vitest-environment jsdom` at the top of each file, which switches the environment to jsdom for that file only. `globals: true` is set in `vitest.config.js` so that `@testing-library/react` can register its automatic DOM cleanup hook after each test.

### @testing-library/react
React Testing Library provides utilities for rendering components and querying the DOM in a way that reflects how a user interacts with the UI, rather than testing implementation details. Queries such as `getByLabelText` and `getByRole` encourage accessible markup by requiring elements to be findable the same way a screen reader would find them.

### @testing-library/user-event
Simulates real browser interactions (typing, clicking, tabbing) more accurately than `fireEvent`. Used in the App tests to trigger validation and form submission flows. The modern `userEvent.setup()` API is used throughout, which correctly dispatches pointer, keyboard, and input events in the right order.

### @testing-library/jest-dom
Extends Vitest's `expect` with DOM-specific matchers such as `toBeInTheDocument`, `toHaveClass`, and `toBeDisabled`. These produce clearer failure messages than equivalent raw assertions. The matchers are registered globally in `vitest.setup.js` using `expect.extend()`.

### jsdom
Provides a browser-like DOM environment inside Node.js. Used as the test environment for frontend component tests. The alternative `happy-dom` is faster but has lower fidelity

### ESLint v8 with Airbnb config
ESLint enforces consistent code style and catches common mistakes at development time.

ESLint v8 was used rather than the latest v9/v10 because `eslint-config-airbnb` officially supports up to v8. Using a newer version would require bridging the legacy config format via `FlatCompat`, adding complexity without benefit for this project.

The config is split into two override blocks — `airbnb-base` for backend Node.js files and `airbnb` + `airbnb/hooks` for frontend React files — so each environment gets the appropriate rule set without cross-contamination.

The config file uses the `.cjs` extension because the project has `"type": "module"` in `package.json`. Without it, Node.js would treat `.eslintrc.js` as an ES module and reject the `module.exports` syntax that the legacy config format requires.

### eslint-config-airbnb / eslint-config-airbnb-base
Airbnb's shareable ESLint configs. `airbnb-base` covers JavaScript and imports; `airbnb` extends it with React and JSX accessibility rules. They are the most comprehensive and widely used opinionated rulesets available for the ESLint ecosystem.

### eslint-plugin-react / eslint-plugin-react-hooks
Peer dependencies of `eslint-config-airbnb`. `eslint-plugin-react` enforces React-specific best practices; `eslint-plugin-react-hooks` enforces the rules of hooks (no conditional hook calls, exhaustive dependency arrays).

`eslint-plugin-react-hooks` is installed at v7 (newer than the `^4.3.0` range declared by `eslint-config-airbnb`). The conflict is resolved using npm's `overrides` field, which maps `eslint-config-airbnb`'s peer dependency to the root project's installed version via the `$eslint-plugin-react-hooks` reference syntax. This avoids the need for `--legacy-peer-deps` on every install.

### eslint-plugin-import
Validates ES module import and export statements — catches unresolved paths, missing extensions where required, and imports of packages not listed in `package.json`.

### eslint-plugin-jsx-a11y
Static analysis of JSX for accessibility issues such as missing ARIA attributes, unlabelled form controls, and non-interactive elements with event handlers. Included as a peer dependency of `eslint-config-airbnb`.

### .gitattributes (eol=lf)
Forces LF line endings in the repository regardless of the developer's OS. This prevents spurious diffs caused by Windows automatically converting line endings to CRLF, and ensures files are consistent when cloned on Linux or macOS CI environments.

---

## Running the application

```bash
cp .env.example .env
npm install
npm run start-backend   # starts the Express API on port 5003
npm run start-frontend  # starts the Vite dev server on port 3000
```

---

## Running tests and linting

```bash
# Run all tests once
npm run test:run

# Run tests in watch mode
npm test

# Run tests with coverage report
npm run test:coverage

# Lint all files
npm run lint

# Lint and auto-fix
npm run lint:fix
```

### Test structure

| File | Environment | Coverage |
|------|-------------|----------|
| `backend/src/__tests__/submit.test.js` | Node | API validation, file upload, error responses |
| `frontend/src/__tests__/App.test.jsx` | jsdom | Form rendering, client validation, submission flows |
| `frontend/src/__tests__/components/DropZone.test.jsx` | jsdom | File selection, drag and drop, styling states |

---

## AI Agent Commands

Claude Code skills are stored in `.claude/commands/` as markdown files. Each file becomes a slash command available in any Claude Code session opened in this repository.

### `/lint`

**File:** `.claude/commands/lint.md`

Runs ESLint across the entire project, automatically fixes all fixable violations, and produces a structured report. Invoke it by typing `/lint` in the Claude Code prompt.

**What it does:**
1. Runs `npm run lint` to capture a baseline of all current violations
2. Runs `npm run lint:fix` to auto-fix everything ESLint can resolve automatically
3. Runs `git diff` to record exactly what changed
4. Re-runs `npm run lint` to identify any violations that require manual intervention
5. Outputs a formatted **Lint Report** with three sections:
   - **Issues Found** — the baseline violations grouped by file
   - **Auto-fixed Changes** — per-file diff of what was changed and why
   - **Remaining Issues** — any violations that could not be auto-fixed, with file, line, rule name, and suggested action

If no violations are found at the baseline scan, the skill exits early with a clean status message.

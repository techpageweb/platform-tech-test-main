# Technical Documentation

## Backend

### Multer v2
Multer is a standard middleware for handling `multipart/form-data` in Express. It integrates directly into the middleware chain and handles streaming file data to disk without buffering the entire upload in memory.

### express-validator
express-validator was chosen for server-side input validation because it integrates directly into the Express middleware chain as an array of validators applied before the route handler runs.

It was preferred over manual validation or alternatives like Joi because it chains rules in a readable format (`.trim().notEmpty().isLength()`), handles sanitisation (`.trim()`) in the same pass, and produces a structured errors array that maps cleanly to per-field error messages on the frontend. The same field names and constraints are mirrored in the client-side `validateFields` function so users get immediate inline feedback without a network round trip, with the backend acting as the authoritative backstop.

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

### ESLint v8 with Airbnb config
ESLint enforces consistent code style and catches common mistakes at development time.

ESLint v8 was used rather than the latest v9/v10 because `eslint-config-airbnb` officially supports up to v8. Using a newer version would require bridging the legacy config format via `FlatCompat`, adding complexity without benefit for this project.

The config is split into two override blocks — `airbnb-base` for backend Node.js files and `airbnb` + `airbnb/hooks` for frontend React files — so each environment gets the appropriate rule set without cross-contamination.

The config file uses the `.cjs` extension because the project has `"type": "module"` in `package.json`. Without it, Node.js would treat `.eslintrc.js` as an ES module and reject the `module.exports` syntax that the legacy config format requires.

### eslint-config-airbnb / eslint-config-airbnb-base
Airbnb's shareable ESLint configs. `airbnb-base` covers JavaScript and imports; `airbnb` extends it with React and JSX accessibility rules. They are the most comprehensive and widely used opinionated rulesets available for the ESLint ecosystem.

### eslint-plugin-react / eslint-plugin-react-hooks
Peer dependencies of `eslint-config-airbnb`. `eslint-plugin-react` enforces React-specific best practices; `eslint-plugin-react-hooks` enforces the rules of hooks (no conditional hook calls, exhaustive dependency arrays).

### eslint-plugin-import
Validates ES module import and export statements — catches unresolved paths, missing extensions where required, and imports of packages not listed in `package.json`.

### eslint-plugin-jsx-a11y
Static analysis of JSX for accessibility issues such as missing ARIA attributes, unlabelled form controls, and non-interactive elements with event handlers. Included as a peer dependency of `eslint-config-airbnb`.

### .gitattributes (eol=lf)
Forces LF line endings in the repository regardless of the developer's OS. This prevents spurious diffs caused by Windows automatically converting line endings to CRLF, and ensures files are consistent when cloned on Linux or macOS CI environments.

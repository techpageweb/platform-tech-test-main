# Technical Documentation

## Backend

### Multer v2
Multer is a standard middleware for handling `multipart/form-data` in Express. It integrates directly into the middleware chain and handles streaming file data to disk without buffering the entire upload in memory.

### express-validator
express-validator was chosen for server-side input validation because it integrates directly into the Express middleware chain as an array of validators applied before the route handler runs. This keeps validation declarative and co-located with the route rather than mixed into business logic.

It was preferred over manual validation or alternatives like Joi because it chains rules in a readable format (`.trim().notEmpty().isLength()`), handles sanitisation (`.trim()`) in the same pass, and produces a structured errors array that maps cleanly to per-field error messages on the frontend. The same field names and constraints are mirrored in the client-side `validateFields` function so users get immediate inline feedback without a network round trip, with the backend acting as the authoritative backstop.

---

## Frontend

### FormData instead of JSON for form submission
The original form submitted field values as a JSON body with `Content-Type: application/json`. This was changed to `FormData` with no explicit `Content-Type` header when file upload was added.

The browser must encode file data in `multipart/form-data` format, which includes a unique boundary string between each part. Setting `Content-Type: application/json` manually would override this and break the upload. By omitting the header entirely, the browser sets `Content-Type: multipart/form-data; boundary=...` automatically with the correct boundary. Text fields are appended to the same `FormData` object alongside the file, so the entire submission travels in one request.

### Tailwind CSS v4
Tailwind provides a utility-first approach to styling that keeps styles co-located with markup, avoids naming collisions, and produces a small production CSS bundle by purging unused classes at build time.

Version 4 was chosen specifically because it ships a dedicated Vite plugin (`@tailwindcss/vite`) that replaces the PostCSS pipeline entirely. This means no `tailwind.config.js`, no `postcss.config.js`, and no separate PostCSS dependency — the plugin wires everything up automatically. Custom animations and theme tokens are declared directly in CSS using `@theme`, keeping configuration in one place.

### @tailwindcss/vite
The official Tailwind v4 Vite plugin. Handles CSS processing inside Vite's own transform pipeline rather than as a PostCSS plugin, which is faster and requires less configuration than the v3 setup.

---

## Project

### .gitattributes (eol=lf)
Forces LF line endings in the repository regardless of the developer's OS. This prevents spurious diffs caused by Windows automatically converting line endings to CRLF, and ensures files are consistent when cloned on Linux or macOS CI environments.

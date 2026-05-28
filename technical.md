# Technical Documentation

## Backend
### Multer v2
Multer is a standard middleware for handling `multipart/form-data` in Express. It integrates directly into the middleware chain and handles streaming file data to disk without buffering the entire upload in memory.

---

## Frontend
### Tailwind CSS v4
Tailwind provides a utility-first approach to styling that keeps styles co-located with markup, avoids naming collisions, and produces a small production CSS bundle by purging unused classes at build time.

Version 4 was chosen specifically because it ships a dedicated Vite plugin (`@tailwindcss/vite`) that replaces the PostCSS pipeline entirely. This means no `tailwind.config.js`, no `postcss.config.js`, and no separate PostCSS dependency — the plugin wires everything up automatically. Custom animations and theme tokens are declared directly in CSS using `@theme`, keeping configuration in one place.

### @tailwindcss/vite
The official Tailwind v4 Vite plugin. Handles CSS processing inside Vite's own transform pipeline rather than as a PostCSS plugin, which is faster and requires less configuration than the v3 setup.

---

## Project
### .gitattributes (eol=lf)
Forces LF line endings in the repository regardless of the developer's OS. This prevents spurious diffs caused by Windows automatically converting line endings to CRLF, and ensures files are consistent when cloned on Linux or macOS CI environments.

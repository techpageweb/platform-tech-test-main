import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Default environment is node; frontend test files override with @vitest-environment jsdom
    environment: 'node',
    // Globals required for @testing-library/react to auto-register its afterEach cleanup hook
    globals: true,
    setupFiles: ['./vitest.setup.js'],
    coverage: {
      provider: 'v8',
      include: ['frontend/src/**', 'backend/src/**'],
      exclude: ['**/index.js', '**/__tests__/**'],
    },
  },
});

module.exports = {
  root: true,
  overrides: [
    // Backend — Node.js ESM
    {
      files: ['backend/**/*.js'],
      extends: ['airbnb-base'],
      env: { node: true },
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },

    // Frontend — React (includes vite.config.js which uses ESM imports)
    {
      files: ['frontend/**/*.{js,jsx}'],
      extends: ['airbnb', 'airbnb/hooks'],
      env: { browser: true },
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
      settings: {
        react: { version: 'detect' },
      },
      rules: {
        // React 17+ automatically transforms JSX, so the import is not required
        'react/react-in-jsx-scope': 'off',
        // Project uses arrow function components throughout
        'react/function-component-definition': ['error', { namedComponents: 'arrow-function' }],
        // htmlFor + id association is the standard accessible pattern; nesting is an alternative,
        // not a requirement — Airbnb's default 'both' is overly strict here
        'jsx-a11y/label-has-associated-control': ['error', { assert: 'htmlFor' }],
        // vite and its plugins are devDependencies used only in config files
        'import/no-extraneous-dependencies': ['error', {
          devDependencies: ['**/*.config.js'],
        }],
        // @tailwindcss/vite uses package.json exports that the ESLint import resolver
        // cannot statically analyse — the package is installed and resolves correctly at runtime
        'import/no-unresolved': ['error', { ignore: ['@tailwindcss/vite'] }],
      },
    },
  ],
};

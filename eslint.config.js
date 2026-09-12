import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: { react, 'react-refresh': reactRefresh },
    rules: {
      // Without this, a component only referenced as <Foo.bar /> reads as unused.
      'react/jsx-uses-vars': 'error',
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  {
    // The WebGL scene drives an imperative render loop: it writes into typed
    // arrays and material properties every frame instead of re-rendering, which
    // is how react-three-fiber is meant to be used. The immutability rule is
    // written for the React Compiler's assumptions and does not apply here.
    files: ['src/components/hero/**/*.jsx'],
    rules: { 'react-hooks/immutability': 'off' },
  },
]

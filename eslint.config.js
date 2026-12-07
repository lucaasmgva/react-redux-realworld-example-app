import eslint from '@eslint/js';
import react from 'eslint-plugin-react';
import globals from 'globals';

export default [
  {
    files: ['src/**/*.jsx'],
    ...react.configs.flat.recommended,
    languageOptions: {
      ...react.configs.flat.recommended.languageOptions,
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
    rules: {
      ...eslint.configs.recommended.rules,
      ...react.configs.flat.recommended.rules,
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'no-console': 'warn',
      'no-unused-vars': 'warn',
    },
    settings: {
      react: {
        version: '19.3.1',
      },
    },
  },
];
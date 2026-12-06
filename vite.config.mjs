import react from '@vitejs/plugin-react';
import { defineConfig, transformWithOxc } from 'vite';

const legacyJsxInJs = {
  name: 'legacy-jsx-in-js',
  enforce: 'pre',
  transform: {
    filter: {
      id: /\/src\/.*\.js$/,
    },
    handler(code, id) {
      return transformWithOxc(code, id, {
        lang: 'jsx',
        jsx: {
          runtime: 'classic',
        },
      });
    },
  },
};

export default defineConfig({
  define: {
    global: 'globalThis',
  },
  plugins: [legacyJsxInJs, react({ jsxRuntime: 'classic' })],
  server: {
    host: '127.0.0.1',
    port: 4100,
  },
});
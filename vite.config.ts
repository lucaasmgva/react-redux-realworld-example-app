import react from '@vitejs/plugin-react';
import reactCompiler from 'babel-plugin-react-compiler';
import { defineConfig } from 'vite';

export default defineConfig({
  define: {
    global: 'globalThis',
  },
  plugins: [
    react({
      babel: {
        plugins: [reactCompiler]
      }
    })
  ],
  server: {
    host: '127.0.0.1',
    port: 4100,
  },
});
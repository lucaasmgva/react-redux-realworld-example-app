import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  define: {
    global: 'globalThis',
  },
  plugins: [
    react({
      compiler: true,
    })
  ],
  server: {
    host: '127.0.0.1',
    port: 4100,
  },
});
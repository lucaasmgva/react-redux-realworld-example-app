import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx,js,jsx}'],
    exclude: ['e2e/**', 'node_modules/**', 'dist/**']
  }
});
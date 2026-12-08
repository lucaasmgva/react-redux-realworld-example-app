import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx,js,jsx}', 'scripts/**/*.test.{ts,tsx,js,jsx,mjs}'],
    exclude: ['e2e/**', 'node_modules/**', 'dist/**'],
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/lib/**', 'src/hooks/**', 'src/components/**', 'src/routes/**'],
      thresholds: {
        statements: 30,
        branches: 30,
        functions: 22,
        lines: 30,
      },
    },
  },
});
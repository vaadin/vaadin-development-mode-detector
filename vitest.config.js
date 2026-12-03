import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    // Node 25+ has its own localStorage global that hides the jsdom one
    execArgv: ['--no-experimental-webstorage'],
    exclude: ['test/no-bundler.test.js', '**/node_modules/**'],
  },
});

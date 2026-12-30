import { defineConfig } from 'vitest/config';

export default defineConfig({
  // The robot brings three.js with it. It loads on its own, after the page is already readable.
  build: { chunkSizeWarningLimit: 600 },
  // Unit tests cover the modules that never touch the page: the content, the search and the neural network.
  test: { environment: 'node', include: ['src/**/*.test.js'] },
});

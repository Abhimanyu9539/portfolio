import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Unit tests cover the pure modules only (retrieval, world maths, console
  // commands); nothing renders, so a DOM is not needed.
  test: { environment: 'node', include: ['src/**/*.test.js'] },
})

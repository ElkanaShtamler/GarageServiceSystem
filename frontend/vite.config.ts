import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The browser talks only to the Vite origin. Vite forwards /api to the backend,
// so the HttpOnly auth cookie is a normal same-origin cookie.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': 'http://localhost:5142' },
  },
})

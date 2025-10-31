import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Vite will run on http://localhost:5173
    port: 5173, 
    proxy: {
      // Any request starting with '/api' (e.g., /api/blogs)
      '/api': {
        // Will be forwarded to your Express server running on 3000
        target: 'http://localhost:3000',
        changeOrigin: true, // Needed for virtual hosting
        secure: false, // Don't verify SSL certificates (good for local dev)
      }
    }
}})

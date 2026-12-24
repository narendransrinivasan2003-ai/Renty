import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/backend': {
        target: process.env.VITE_BACKEND_PROXY || 'http://localhost',
        changeOrigin: true
      }
    }
  }
})

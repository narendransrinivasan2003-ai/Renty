import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const backendProxy = {
  target: process.env.VITE_BACKEND_PROXY || 'http://localhost',
  changeOrigin: true
}

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/backend_2': backendProxy,
      '/backend': backendProxy
    }
  },
  preview: {
    port: 4173,
    proxy: {
      '/backend_2': backendProxy,
      '/backend': backendProxy
    }
  }
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    // ALLOW NGROK TO ACCESS YOUR APP
    allowedHosts: [
      'athrill-physiologically-kamala.ngrok-free.dev'
    ],
    port: 3000, // Frontend runs here
    proxy: {
      // The Bridge: Any request starting with /api goes to the backend
      '/api': {
        target: 'http://localhost:4000', // CHANGE THIS to your backend port
        changeOrigin: true,
        secure: false,
      },
    },
  }
})
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/graphql': {
        target: 'http://nginx',
        changeOrigin: false,
        headers: { Host: 'localhost:8080' }
      }
    }
  }
})

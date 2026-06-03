import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const target = process.env.TARGET || 'http://localhost:8000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0',
    port: 8080,
    proxy: {
      '/api': {
        target: target,
        changeOrigin: true,
        headers: {
          Referer: target
        }
      },
      '/accounts': {
        target: target,
        changeOrigin: true,
        headers: {
          Referer: target
        }
      },
      '/public': {
        target: target,
        changeOrigin: true,
        headers: {
          Referer: target
        }
      },
      '/ws': {
        target: target,
        changeOrigin: true,
        ws: true
      }
    }
  },
  resolve: {
    alias: {
      'react': path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
      'lucide-react': path.resolve(__dirname, 'node_modules/lucide-react'),
      'framer-motion': path.resolve(__dirname, 'node_modules/framer-motion'),
      'gsap': path.resolve(__dirname, 'node_modules/gsap'),
    }
  }
})


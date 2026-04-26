import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(__dirname, './src') },
      {
        find: /.*\/element-plus\/es\/.*\/hooks\/.*/,
        replacement: path.resolve(__dirname, './src/mocks/element-plus-fix.mjs')
      },
      {
        find: /.*\/element-plus\/es\/.*\/utils\/.*/,
        replacement: path.resolve(__dirname, './src/mocks/element-plus-fix.mjs')
      }
    ]
  },
  base: '/admin/',
  define: {
    'process.env': {},
    global: 'window',
  },
  build: {
    outDir: '../../../dist/admin',
    emptyOutDir: true
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/public': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
  }
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env': {}
  },
  optimizeDeps: {
    include: ['monaco-editor/esm/vs/editor/editor.worker']
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://nexuscode.codes',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Resolve assets from the document on the custom domain and on Pages previews.
  base: './',
  plugins: [react()],
  build: { target: 'es2022', sourcemap: false },
})

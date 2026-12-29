import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// one self-contained HTML in docs/: opens by double click and is served by GitHub Pages (branch main, folder /docs)
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: { outDir: 'docs', emptyOutDir: true },
})

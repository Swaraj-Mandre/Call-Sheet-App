import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite serves the app while we develop (`npm run dev`) and bundles it for
// Vercel (`npm run build`). Vitest reads the same file, so tests need no
// separate setup.
export default defineConfig({
  plugins: [react()],
})

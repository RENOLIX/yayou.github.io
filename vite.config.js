import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const page = (p) => fileURLToPath(new URL(p, import.meta.url))

// Publié sur https://yayoukids.com/ (domaine branché sur GitHub Pages) : deux pages, la boutique et le panel /admin/.
export default defineConfig(() => ({
  base: process.env.SITE_BASE || '/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1200,
    rolldownOptions: { input: { main: page('./index.html'), admin: page('./admin/index.html') } },
  },
}))

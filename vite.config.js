import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const page = (p) => fileURLToPath(new URL(p, import.meta.url))

// Publié sur https://renolix.github.io/yayou.github.io/ : deux pages, la boutique et le panel /admin/.
// En local (npm run dev) le site tourne à la racine.
export default defineConfig(({ command }) => ({
  base: process.env.SITE_BASE || (command === 'build' ? '/yayou.github.io/' : '/'),
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1200,
    rolldownOptions: { input: { main: page('./index.html'), admin: page('./admin/index.html') } },
  },
}))

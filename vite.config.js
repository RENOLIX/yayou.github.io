import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base: the build works at https://<user>.github.io/yayou.github.io/
// as well as on a custom domain or at the root of a user site.
export default defineConfig({
  base: './',
  plugins: [react()],
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Servido bajo https://<usuario>.github.io/kuara-banco/ en GitHub Pages
  base: process.env.GITHUB_PAGES ? '/kuara-banco/' : '/',
  server: {
    allowedHosts: true,
  },
})

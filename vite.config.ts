import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Use relative base so builds work cleanly on GitHub Pages, Vercel, and Cloudflare Pages
  base: './',
  plugins: [react(), tailwindcss()],
})

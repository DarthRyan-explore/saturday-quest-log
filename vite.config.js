import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  base: './', // relative paths make the build work on any subdirectory (like GitHub Pages)
  server: {
    host: true, // listen on all local network addresses for mobile testing
    port: 5173
  }
})

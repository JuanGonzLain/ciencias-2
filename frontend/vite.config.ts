import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Permite cargar los recursos desde una carpeta local (file://) sin servidor.
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
  },
})

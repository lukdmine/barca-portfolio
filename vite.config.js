import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // dvě stránky: titulní portfolio a podstránka o Dolomitech
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        dolomity: 'dolomity.html',
      },
    },
  },
})

import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        bda: resolve(__dirname, 'bda-panel.html'),
      },
    },
  },
})

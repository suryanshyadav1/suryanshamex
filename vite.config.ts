import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three-core'
          if (id.includes('@react-three')) return 'r3f'
          if (id.includes('framer-motion') || id.includes('gsap')) return 'motion'
          if (id.includes('world-atlas') || id.includes('topojson-client')) return 'geo'
        },
      },
    },
  },
})

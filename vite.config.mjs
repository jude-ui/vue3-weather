import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // GitHub Pages(/vue3-weather/) 하위 경로에서도 동작하도록 상대 경로로 빌드
  base: './',
  publicDir: 'static',
  plugins: [vue()],
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    outDir: 'docs',
    emptyOutDir: true
  },
  server: {
    port: 8080
  }
})

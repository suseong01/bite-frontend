import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // 개발 서버에서 백엔드로 요청을 전달한다. 브라우저에는 같은 출처(localhost:5173)로 보인다.
    proxy: {
      '/api': 'http://localhost:8080',
      // 구글 로그인 시작·콜백은 /api로 시작하지 않는다 (docs/apis/conventions.md)
      '/oauth2': 'http://localhost:8080',
      '/login/oauth2': 'http://localhost:8080',
    },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    postcss: './postcss.config.js',
  },
  define: {
    // 일부 브라우저 번들에서 사용되는 Node 글로벌을 브라우저 글로벌로 매핑
    global: 'globalThis',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@api': path.resolve(__dirname, './src/api'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@constants': path.resolve(__dirname, './src/constants'),
      '@styles': path.resolve(__dirname, './src/styles'),
      '@types': path.resolve(__dirname, './src/types'),
      '@store': path.resolve(__dirname, './src/store'),
      '@lib': path.resolve(__dirname, './src/lib'),
    },
  },
  // 개발 서버 프록시 설정
  server: {
    proxy: {
      // API 프록시
      '/api': {
        target: 'https://i13e204.p.ssafy.io',
        changeOrigin: true,
        secure: true,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('proxy error', err)
          })
          proxy.on('proxyReq', (_proxyReq, req, _res) => {
            console.log('Sending Request to the Target:', req.method, req.url)
          })
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log(
              'Received Response from the Target:',
              proxyRes.statusCode,
              req.url,
            )
          })
        },
      },
      // SockJS/STOMP 채팅 엔드포인트 프록시 (개발 환경)
      '/ws-chat': {
        target: 'http://i13e204.p.ssafy.io:8443',
        changeOrigin: true,
        ws: true,
        secure: false,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('ws proxy error', err)
          })
          proxy.on('proxyReq', (_proxyReq, req, _res) => {
            console.log('WS Sending Request:', req.method, req.url)
          })
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('WS Received Response:', proxyRes.statusCode, req.url)
          })
        },
      },
    },
  },

//   /* 
//   📝 프록시 작동 원리:
  
//   🔴 기존 (CORS 에러):
//   localhost:5173 → https://i13e204.p.ssafy.io/api/v1/events
//   (브라우저가 Cross-Origin 요청으로 판단하여 차단)
  
//   🟢 프록시 적용 후:
//   localhost:5173/api/v1/events → Vite 개발서버가 중계 → https://i13e204.p.ssafy.io/api/v1/events
//   (브라우저는 같은 Origin으로 인식, Vite 서버가 대신 외부 API 호출)
  
//   ⚡ 장점:
//   - 개발 환경에서 CORS 문제 완전 해결
//   - 실제 백엔드 API와 동일한 엔드포인트 사용 가능
//   - 프로덕션 배포 시에는 프록시 없이 직접 통신
//   */
// })
// =====

// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import path from 'path'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   css: {
//     postcss: './postcss.config.js',
//   },
//   resolve: {
//     alias: {
//       '@': path.resolve(__dirname, './src'),
//       '@components': path.resolve(__dirname, './src/components'),
//       '@pages': path.resolve(__dirname, './src/pages'),
//       '@hooks': path.resolve(__dirname, './src/hooks'),
//       '@api': path.resolve(__dirname, './src/api'),
//       '@utils': path.resolve(__dirname, './src/utils'),
//       '@constants': path.resolve(__dirname, './src/constants'),
//       '@styles': path.resolve(__dirname, './src/styles'),
//       '@types': path.resolve(__dirname, './src/types'),
//       '@store': path.resolve(__dirname, './src/store'),
//       '@lib': path.resolve(__dirname, './src/lib'),
//     },
//   },
})

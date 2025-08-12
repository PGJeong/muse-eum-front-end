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
  // 여기부터 feature-archive 브랜치 내용
  // server: {
  //   proxy: {
  //     '/api/v1': {
  //       target: 'https://i13e204.p.ssafy.io',
  //       changeOrigin: true,
  //       secure: false,
  //       configure: (proxy, options) => {
  //         proxy.on('proxyReq', (proxyReq, req, res) => {
  //           // CORS 헤더 추가
  //           proxyReq.setHeader('Origin', 'https://i13e204.p.ssafy.io')
  //         })
  //       }
  //     }
  //   }
  // },
  // 여기까지 feature-archive 브랜치

//   // // ⭐ 새로 추가된 부분: CORS 문제 해결을 위한 개발 서버 프록시 설정
//   server: {
//     proxy: {
//       // 📌 프록시 규칙: '/api'로 시작하는 모든 요청을 프록시 처리
//       '/api': {
//         // 🎯 타겟 서버: 실제 백엔드 API 서버 주소
//         target: 'https://i13e204.p.ssafy.io',
//         // target: 'https://d318136ab22c.ngrok-free.app',

//         // 🔄 changeOrigin: Origin 헤더를 타겟 서버로 변경 (CORS 우회)
//         // false: localhost:5173 → true: i13e204.p.ssafy.io
//         changeOrigin: true,

//         // 🔒 secure: HTTPS 인증서 검증 활성화 (프로덕션 서버용)
//         secure: true,

//         // 📊 디버깅을 위한 프록시 이벤트 로그 설정
//         configure: (proxy, _options) => {
//           // ❌ 프록시 에러 발생 시 콘솔 로그
//           proxy.on('error', (err, _req, _res) => {
//             console.log('proxy error', err)
//           })

//           // 🚀 클라이언트 → 서버 요청 시 로그
//           proxy.on('proxyReq', (_proxyReq, req, _res) => {
//             console.log('Sending Request to the Target:', req.method, req.url)
//           })

//           // ✅ 서버 → 클라이언트 응답 시 로그
//           proxy.on('proxyRes', (proxyRes, req, _res) => {
//             console.log(
//               'Received Response from the Target:',
//               proxyRes.statusCode,
//               req.url,
//             )
//           })
//         },
//       },
//       // 📌 SockJS/STOMP 채팅 엔드포인트 프록시 (개발 환경)
//       // Dev에서는 동일 출처로 접속하기 위해 Vite가 8443 포트의 백엔드를 중계
//       '/ws-chat': {
//         target: 'http://i13e204.p.ssafy.io:8443',
//         changeOrigin: true,
//         ws: true,
//         secure: false,
//         configure: (proxy, _options) => {
//           proxy.on('error', (err, _req, _res) => {
//             console.log('ws proxy error', err)
//           })
//           proxy.on('proxyReq', (_proxyReq, req, _res) => {
//             console.log('WS Sending Request:', req.method, req.url)
//           })
//           proxy.on('proxyRes', (proxyRes, req, _res) => {
//             console.log('WS Received Response:', proxyRes.statusCode, req.url)
//           })
//         },
//       },
//     },
//   },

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
// })

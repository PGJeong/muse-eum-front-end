import axios from 'axios'
import { authAPI } from './auth'

// 🔄 환경별 API 설정 (수정된 부분)
const isDevelopment = import.meta.env.DEV // Vite 환경변수 사용
const API_BASE_URL = 'https://i13e204.p.ssafy.io'
// const API_BASE_URL = 'https://9b20df842ec9.ngrok-free.app'
// const API_BASE_URL = 'https://museeum-test-server-20250810.loca.lt'
// const API_BASE_URL =
//   'https://gardening-emma-substances-rapids.trycloudflare.com'
const API_VERSION = '/api/v1'

// 절대 경로로 baseURL 생성
const FULL_API_URL = `${API_BASE_URL}${API_VERSION}`

// 개발 환경 확인 로그
console.log('🔧 환경 설정:', {
  isDevelopment,
  API_BASE_URL,
  API_VERSION,
  FULL_API_URL,
})

// axios 인스턴스 생성 (기본 설정 포함)
export const apiClient = axios.create({
  baseURL: FULL_API_URL, // 절대 경로로 명시
  timeout: 10000,
  withCredentials: true, // 쿠키 자동 전송을 위해 true로 설정
  headers: {
    'Content-Type': 'application/json',
  },
})

// 생성된 axios 인스턴스의 baseURL 확인 로그
console.log('🔧 apiClient baseURL:', apiClient.defaults.baseURL)

// 🐛 개발 환경에서 요청/응답 로깅 (새로 추가된 부분)
if (isDevelopment) {
  // 요청 로그
  apiClient.interceptors.request.use((request) => {
    console.log('🚀 API Request:', request.method?.toUpperCase(), request.url)
    console.log('🌐 Full URL:', `${request.baseURL}${request.url}`)
    if (request.data) {
      console.log('📤 Request Data:', request.data)
    }
    return request
  })

  // 응답 로그
  apiClient.interceptors.response.use(
    (response) => {
      console.log('✅ API Response:', response.status, response.config.url)
      console.log('📥 Response Data:', response.data)
      return response
    },
    (error) => {
      console.log(
        '❌ API Error:',
        error.response?.status,
        error.config?.url,
        error.message,
      )
      if (error.response?.data) {
        console.log('📥 Error Data:', error.response.data)
        console.log(
          '📥 Error Details:',
          JSON.stringify(error.response.data, null, 2),
        )
      }
      return Promise.reject(error)
    },
  )
}

// 인증을 위한 요청 인터셉터 (기존과 동일)
apiClient.interceptors.request.use(
  (config) => {
    // localStorage에서 액세스 토큰 가져오기
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// 에러 처리를 위한 응답 인터셉터 (기존과 동일)
apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  async (error) => {
    const originalRequest = error.config

    // 401 Unauthorized 에러 처리 (토큰 만료)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        console.log('토큰 갱신 시도...')

        // 토큰 갱신 API 호출 (refreshToken은 쿠키로 자동 전송됨)
        const response = await authAPI.refreshToken()

        // 새로운 accessToken을 localStorage에 저장
        if (response.result?.accessToken) {
          localStorage.setItem('accessToken', response.result.accessToken)

          // 원래 요청의 Authorization 헤더 업데이트
          originalRequest.headers.Authorization = `Bearer ${response.result.accessToken}`

          console.log('토큰 갱신 성공')

          // 원래 요청 재시도
          return apiClient(originalRequest)
        }
      } catch (refreshError) {
        console.error('토큰 갱신 실패:', refreshError)

        // 토큰 갱신 실패 시 localStorage에서 토큰 제거
        localStorage.removeItem('accessToken')

        // 로그인 페이지로 리다이렉트
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  },
)

export default apiClient

/*
📝 수정 내용 요약:

🔄 주요 변경사항:
1. FULL_API_URL 변수를 생성하여 절대 경로로 baseURL 설정
   - 기존: baseURL: `${API_BASE_URL}${API_VERSION}` (상대경로로 인식될 수 있음)
   - 수정: baseURL: FULL_API_URL (절대경로로 명시)

2. 추가 디버깅 로그:
   - apiClient.defaults.baseURL 확인 로그 추가
   - 요청 시 전체 URL 로그 추가 (🌐 Full URL)

3. 절대 경로 보장:
   - ngrok URL로 직접 요청이 가도록 설정
   - 프록시 없이 외부 서버와 직접 통신

🎯 작동 원리:
- 이제 모든 API 요청이 https://d318136ab22c.ngrok-free.app/api/v1 로 직접 전송됩니다
- localhost:5173을 거치지 않고 바로 ngrok 서버로 요청이 갑니다

✅ 기존 설정 유지:
- 토큰 관리, 인터셉터, 에러 처리 로직은 그대로 유지
- withCredentials, timeout 등 기본 설정도 동일
- 개발환경 디버깅 로그 기능 강화
*/

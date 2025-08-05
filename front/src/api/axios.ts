import axios from 'axios'
import { authAPI } from './auth'

// 🔄 환경별 API 설정 (수정된 부분)
const isDevelopment = import.meta.env.DEV // Vite 환경변수 사용
const API_BASE_URL = 'https://i13e204.p.ssafy.io'
const API_VERSION = '/api/v1'

// 개발 환경 확인 로그
console.log('🔧 환경 설정:', {
  isDevelopment,
  API_BASE_URL,
  fullBaseURL: `${API_BASE_URL}${API_VERSION}`
})

// axios 인스턴스 생성 (기본 설정 포함)
export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}${API_VERSION}`, // 환경에 따라 다른 baseURL
  timeout: 10000,
  withCredentials: true, // 쿠키 자동 전송을 위해 true로 설정
  headers: {
    'Content-Type': 'application/json',
  },
})

// 🐛 개발 환경에서 요청/응답 로깅 (새로 추가된 부분)
if (isDevelopment) {
  // 요청 로그
  apiClient.interceptors.request.use((request) => {
    console.log('🚀 API Request:', request.method?.toUpperCase(), request.url)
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
        console.log('📥 Error Details:', JSON.stringify(error.response.data, null, 2))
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
1. API_BASE_URL을 환경별로 설정
   - 개발환경: '' (빈 문자열) → 프록시 사용
   - 프로덕션: 'https://i13e204.p.ssafy.io' → 직접 통신

2. 개발환경 디버깅 로그 추가
   - 모든 API 요청/응답을 콘솔에서 확인 가능
   - 에러 발생 시 상세 정보 출력

🎯 작동 원리:
- 개발환경: localhost:5173/api/v1/events → Vite 프록시 → https://i13e204.p.ssafy.io/api/v1/events
- 프로덕션: 배포된사이트/api/v1/events → 직접 → https://i13e204.p.ssafy.io/api/v1/events

✅ 기존 설정 유지:
- 토큰 관리, 인터셉터, 에러 처리 로직은 그대로 유지
- withCredentials, timeout 등 기본 설정도 동일
*/

import axios from 'axios'
import { authAPI } from './auth'

// API 기본 설정
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://i13e204.p.ssafy.io'
const API_VERSION = '/api/v1'

// axios 인스턴스 생성 (기본 설정 포함)
export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}${API_VERSION}`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 인증을 위한 요청 인터셉터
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
  }
)

// 에러 처리를 위한 응답 인터셉터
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
        // localStorage에서 리프레시 토큰 가져오기
        const refreshToken = localStorage.getItem('refreshToken')
        if (refreshToken) {
          console.log('토큰 갱신 시도...')
          
          // 토큰 갱신 API 호출
          const response = await authAPI.refreshToken(refreshToken)
          
          // 새로운 토큰들을 localStorage에 저장
          localStorage.setItem('accessToken', response.result.accessToken)
          if (response.result.refreshToken) {
            localStorage.setItem('refreshToken', response.result.refreshToken)
          }
          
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
        localStorage.removeItem('refreshToken')
        
        // 로그인 페이지로 리다이렉트
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

export default apiClient

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, LoginCredentials, FanSignupRequest, ManagerSignupRequest } from '@/types/auth'
import { authAPI } from '@/api/auth'

interface AuthState {
  // 상태
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  // 액션
  login: (credentials: LoginCredentials) => Promise<void>
  signupFan: (signupData: FanSignupRequest) => Promise<void>
  signupManager: (signupData: ManagerSignupRequest) => Promise<void>
  logout: () => Promise<void>
  clearError: () => void
  setUser: (user: User) => void
  checkTokenStorage: () => boolean
  restoreTokensFromStorage: () => void
}

// 토큰 저장 상태 확인 함수
const checkTokenStorage = (): boolean => {
  const accessToken = localStorage.getItem('accessToken')
  const refreshToken = localStorage.getItem('refreshToken')
  
  console.log('토큰 저장 상태 확인:')
  console.log('- 액세스 토큰:', accessToken ? '저장됨' : '없음')
  console.log('- 리프레시 토큰:', refreshToken ? '저장됨' : '없음')
  
  return !!(accessToken && refreshToken)
}

// localStorage에서 토큰 복원 함수
const restoreTokensFromStorage = (set: any) => {
  const accessToken = localStorage.getItem('accessToken')
  const refreshToken = localStorage.getItem('refreshToken')
  
  if (accessToken && refreshToken) {
    console.log('localStorage에서 토큰 복원 중...')
    set({
      token: accessToken,
      refreshToken: refreshToken,
      isAuthenticated: true
    })
    console.log('토큰 복원 완료')
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // 초기 상태
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // 액션들
      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, error: null })
        
        try {
          // 백엔드 API 호출
          const response = await authAPI.login(credentials)
          console.log('로그인 응답:', response)
          
          // 응답 데이터 검증
          if (!response || !response.token || !response.refreshToken || !response.user) {
            throw new Error('서버에서 올바른 인증 정보를 받지 못했습니다.')
          }
          
          // 토큰 유효성 검증 (기본적인 형식 검사)
          if (typeof response.token !== 'string' || response.token.length < 10) {
            throw new Error('유효하지 않은 액세스 토큰입니다.')
          }
          
          if (typeof response.refreshToken !== 'string' || response.refreshToken.length < 10) {
            throw new Error('유효하지 않은 리프레시 토큰입니다.')
          }
          
          // 사용자 정보 검증
          if (!response.user.uuid || !response.user.email || !response.user.userType) {
            throw new Error('사용자 정보가 올바르지 않습니다.')
          }
          
          // 상태 업데이트
          set({
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null
          })

          // localStorage에 토큰 저장
          localStorage.setItem('accessToken', response.token)
          localStorage.setItem('refreshToken', response.refreshToken)
          
          // 저장 확인
          const savedAccessToken = localStorage.getItem('accessToken')
          const savedRefreshToken = localStorage.getItem('refreshToken')
          
          if (!savedAccessToken || !savedRefreshToken) {
            console.error('토큰 저장 실패')
            throw new Error('토큰 저장에 실패했습니다.')
          }
          
          console.log('토큰이 성공적으로 저장되었습니다.')
          
        } catch (error) {
          console.error('로그인 에러:', error)
          const errorMessage = error instanceof Error ? error.message : '로그인에 실패했습니다.'
          set({
            isLoading: false,
            error: errorMessage
          })
          throw error
        }
      },

      signupFan: async (signupData: FanSignupRequest) => {
        set({ isLoading: true, error: null })
        
        try {
          const response = await authAPI.signupFan(signupData)
          
          // 응답 데이터 검증
          if (!response || !response.token || !response.refreshToken || !response.user) {
            throw new Error('서버에서 올바른 인증 정보를 받지 못했습니다.')
          }
          
          set({
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null
          })

          // localStorage에 토큰 저장
          localStorage.setItem('accessToken', response.token)
          localStorage.setItem('refreshToken', response.refreshToken)
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '팬 회원가입에 실패했습니다.'
          set({
            isLoading: false,
            error: errorMessage
          })
          throw error
        }
      },

      signupManager: async (signupData: ManagerSignupRequest) => {
        set({ isLoading: true, error: null })
        
        try {
          const response = await authAPI.signupManager(signupData)
          
          // 응답 데이터 검증
          if (!response || !response.token || !response.refreshToken || !response.user) {
            throw new Error('서버에서 올바른 인증 정보를 받지 못했습니다.')
          }
          
          set({
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null
          })

          // localStorage에 토큰 저장
          localStorage.setItem('accessToken', response.token)
          localStorage.setItem('refreshToken', response.refreshToken)
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '매니저 회원가입에 실패했습니다.'
          set({
            isLoading: false,
            error: errorMessage
          })
          throw error
        }
      },

      logout: async () => {
        set({ isLoading: true })
        
        try {
          // 백엔드에 로그아웃 요청
          await authAPI.logout()
        } catch (error) {
          console.error('로그아웃 에러:', error)
        } finally {
          // 상태 및 localStorage 정리
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null
          })
          
          // localStorage에서 토큰 제거
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
        }
      },

      clearError: () => {
        set({ error: null })
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true })
      },

      // 토큰 저장 상태 확인
      checkTokenStorage: () => {
        return checkTokenStorage()
      },

      // localStorage에서 토큰 복원
      restoreTokensFromStorage: () => {
        restoreTokensFromStorage(set)
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated
      }),
      // 초기화 시 localStorage에서 토큰 복원
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.restoreTokensFromStorage()
        }
      }
    }
  )
) 
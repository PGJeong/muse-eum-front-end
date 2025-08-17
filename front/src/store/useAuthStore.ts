import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  User,
  LoginCredentials,
  FanSignupRequest,
  ManagerSignupRequest,
  BaseUserInfo,
  UserType,
} from '@/types/auth'
import { authAPI } from '@/api/auth'
import { extractRoleFromToken, extractUUIDFromToken } from '@/utils/jwt'

interface AuthState {
  // 상태
  user: User | null
  token: string | null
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

// 쿠키 유틸리티 함수들
const setCookie = (name: string, value: string, days: number = 7) => {
  const expires = new Date()
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)

  // localhost에서는 secure 제거
  document.cookie = `${name}=${value}; path=/; expires=${expires.toUTCString()}`
}

const deleteCookie = (name: string) => {
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
}

// 토큰 저장 상태 확인 함수
const checkTokenStorage = (): boolean => {
  const accessToken = localStorage.getItem('accessToken')

  console.log('토큰 저장 상태 확인:')
  console.log('- 액세스 토큰:', accessToken ? '저장됨' : '없음')

  return !!accessToken
}

// localStorage에서 토큰 복원 함수
const restoreTokensFromStorage = (set: any) => {
  const accessToken = localStorage.getItem('accessToken')

  if (accessToken) {
    console.log('localStorage에서 토큰 복원 중...')
    
    try {
      // 토큰에서 사용자 정보 추출
      const roleFromToken = extractRoleFromToken(accessToken)
      const uuidFromToken = extractUUIDFromToken(accessToken)
      
      // role을 기반으로 userType 결정
      const getUserTypeFromRole = (role: string): UserType => {
        const normalizedRole = role.toUpperCase()
        if (normalizedRole === 'FAN' || normalizedRole === 'ROLE_FAN') return 'fan'
        if (normalizedRole === 'ARTIST' || normalizedRole === 'ROLE_ARTIST') return 'artist'
        if (normalizedRole === 'MANAGER' || normalizedRole === 'ROLE_MANAGER') return 'manager'
        return 'fan' // 기본값
      }

      // 기본 사용자 정보 생성
      const userFromToken: BaseUserInfo = {
        uuid: uuidFromToken || 'unknown',
        name: '사용자',
        email: '',
        userType: getUserTypeFromRole(roleFromToken || 'FAN'),
        role: roleFromToken || 'FAN',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      set({
        user: userFromToken,
        token: accessToken,
        isAuthenticated: true,
      })
      console.log('토큰 복원 완료 - 사용자 정보:', userFromToken)
    } catch (error) {
      console.error('토큰에서 사용자 정보 추출 실패:', error)
      // 토큰이 유효하지 않으면 제거
      localStorage.removeItem('accessToken')
      set({
        user: null,
        token: null,
        isAuthenticated: false,
      })
    }
  } else {
    // 토큰이 없으면 인증 상태를 false로 설정
    console.log('토큰이 없음 - 인증되지 않은 상태로 설정')
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    })
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // 초기 상태
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // 액션들
      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, error: null })

        try {
          // 백엔드 API 호출
          const response = await authAPI.login(credentials)

          // 응답 데이터 검증
          if (
            !response ||
            !response.isSuccess ||
            !response.result ||
            !response.result.accessToken
          ) {
            throw new Error('서버에서 올바른 인증 정보를 받지 못했습니다.')
          }

          // 토큰 유효성 검증 (기본적인 형식 검사)
          if (
            typeof response.result.accessToken !== 'string' ||
            response.result.accessToken.length < 10
          ) {
            throw new Error('유효하지 않은 액세스 토큰입니다.')
          }

          // 토큰에서 role 정보 추출
          const roleFromToken = extractRoleFromToken(
            response.result.accessToken,
          )
          const uuidFromToken = extractUUIDFromToken(
            response.result.accessToken,
          )

          console.log('토큰에서 추출한 정보:', {
            role: roleFromToken,
            uuid: uuidFromToken,
          })

          // role을 기반으로 userType 결정
          const getUserTypeFromRole = (role: string): UserType => {
            const normalizedRole = role.toUpperCase()
            if (normalizedRole === 'FAN' || normalizedRole === 'ROLE_FAN') return 'fan'
            if (normalizedRole === 'ARTIST' || normalizedRole === 'ROLE_ARTIST') return 'artist'
            if (normalizedRole === 'MANAGER' || normalizedRole === 'ROLE_MANAGER') return 'manager'
            return 'fan' // 기본값
          }

          // 토큰에서 사용자 정보 생성 (서버에서 user 정보를 제공하지 않는 경우)
          const userFromToken: BaseUserInfo = {
            uuid: uuidFromToken || 'unknown',
            name: credentials.email.split('@')[0], // 임시 이름
            email: credentials.email,
            userType: getUserTypeFromRole(roleFromToken || 'FAN'),
            role: roleFromToken || 'FAN',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }

          // 토큰에서 추출한 role 정보로 사용자 정보 업데이트
          const updatedUser = {
            ...userFromToken,
            role: roleFromToken || 'FAN',
          }

          // 상태 업데이트 (refreshToken은 쿠키로 관리되므로 제거)
          set({
            user: updatedUser,
            token: response.result.accessToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })

          // localStorage에 accessToken 저장 (기존)
          localStorage.setItem('accessToken', response.result.accessToken)

          // 🆕 쿠키에도 accessToken 저장 (SSE용)
          setCookie('accessToken', response.result.accessToken, 7) // 7일간 유지

          // 저장 확인
          const savedAccessToken = localStorage.getItem('accessToken')

          if (!savedAccessToken) {
            console.error('액세스 토큰 저장 실패')
            throw new Error('액세스 토큰 저장에 실패했습니다.')
          }

          console.log(
            '액세스 토큰이 localStorage와 쿠키에 성공적으로 저장되었습니다.',
          )
          console.log(
            '쿠키 확인:',
            document.cookie.includes('accessToken') ? '저장됨' : '저장 실패',
          )
        } catch (error) {
          console.error('로그인 에러:', error)
          const errorMessage =
            error instanceof Error ? error.message : '로그인에 실패했습니다.'
          set({
            isLoading: false,
            error: errorMessage,
          })
          throw error
        }
      },

      signupFan: async (signupData: FanSignupRequest) => {
        set({ isLoading: true, error: null })

        try {
          const response = await authAPI.signupFan(signupData)

          // 응답 데이터 검증 - 회원가입 성공 여부만 확인
          if (!response || !response.isSuccess) {
            throw new Error('서버에서 올바른 응답을 받지 못했습니다.')
          }

          console.log('팬 회원가입 성공:', response)

          // 회원가입 성공 후 상태 초기화 (토큰은 로그인에서 받음)
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          })
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : '팬 회원가입에 실패했습니다.'
          set({
            isLoading: false,
            error: errorMessage,
          })
          throw error
        }
      },

      signupManager: async (signupData: ManagerSignupRequest) => {
        set({ isLoading: true, error: null })

        try {
          const response = await authAPI.signupManager(signupData)

          // 응답 데이터 검증 - 회원가입 성공 여부만 확인
          if (!response || !response.isSuccess) {
            throw new Error('서버에서 올바른 응답을 받지 못했습니다.')
          }

          console.log('매니저 회원가입 성공:', response)

          // 회원가입 성공 후 상태 초기화 (토큰은 로그인에서 받음)
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          })
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : '매니저 회원가입에 실패했습니다.'
          set({
            isLoading: false,
            error: errorMessage,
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
          // localStorage에서 토큰 제거 (기존)
          localStorage.removeItem('accessToken')

          // 🆕 쿠키에서도 토큰 제거 (SSE용)
          deleteCookie('accessToken')

          // Zustand persist 저장소도 초기화
          localStorage.removeItem('auth-storage')

          // 상태 초기화
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          })

          console.log('로그아웃 완료 - localStorage와 쿠키에서 토큰 제거됨')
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
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      // 초기화 시 localStorage에서 토큰 복원
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.restoreTokensFromStorage()
        }
      },
    },
  ),
)

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, LoginCredentials, FanSignupRequest, ManagerSignupRequest } from '@/types/auth'
import { authAPI } from '@/api/auth'

interface AuthState {
  // State
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  // Actions
  login: (credentials: LoginCredentials) => Promise<void>
  signupFan: (signupData: FanSignupRequest) => Promise<void>
  signupManager: (signupData: ManagerSignupRequest) => Promise<void>
  logout: () => Promise<void>
  clearError: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, error: null })
        
        try {
          const response = await authAPI.login(credentials)
          console.log(response)
          
          set({
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null
          })

          // Store tokens in localStorage
          localStorage.setItem('accessToken', response.token)
          localStorage.setItem('refreshToken', response.refreshToken)
        } catch (error) {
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
          
          set({
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null
          })

          // Store tokens in localStorage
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
          
          set({
            user: response.user,
            token: response.token,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null
          })

          // Store tokens in localStorage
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
          await authAPI.logout()
        } catch (error) {
          console.error('Logout error:', error)
        } finally {
          // Clear state and localStorage
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null
          })
          
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
        }
      },

      clearError: () => {
        set({ error: null })
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true })
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
) 
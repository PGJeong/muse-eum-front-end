import { apiClient } from './axios'
import type { 
  LoginCredentials, 
  AuthResponse, 
  SignupRequest, 
  RefreshTokenRequest,
  User 
} from '@/types/auth'

// Authentication API endpoints
const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  REFRESH: '/auth/refresh',
  VERIFY: '/auth/verify',
  LOGOUT: '/auth/logout',
  VERIFY_IDENTIFICATION: '/auth/verify-identification'
}

// Authentication API service
export const authAPI = {
  /**
   * 로그인 API
   * 팬, 매니저, 아티스트 계정 모두 지원
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.LOGIN, credentials)
    return response.data
  },

  /**
   * 회원가입 API
   * 팬과 매니저 계정 생성 지원
   */
  async signup(signupData: SignupRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.SIGNUP, signupData)
    return response.data
  },

  /**
   * 토큰 갱신 API
   */
  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.REFRESH, {
      refreshToken
    })
    return response.data
  },

  /**
   * 토큰 검증 API
   */
  async verifyToken(): Promise<{ user: User }> {
    const response = await apiClient.get<{ user: User }>(AUTH_ENDPOINTS.VERIFY)
    return response.data
  },

  /**
   * 로그아웃 API
   */
  async logout(): Promise<void> {
    await apiClient.post(AUTH_ENDPOINTS.LOGOUT)
  },

  /**
   * 본인인증 API (팬 계정용)
   */
  async verifyIdentification(identificationData: {
    method: 'ID_CARD' | 'FACE_RECOGNITION'
    data: string // Base64 encoded image or document
  }): Promise<{ verified: boolean }> {
    const response = await apiClient.post<{ verified: boolean }>(
      AUTH_ENDPOINTS.VERIFY_IDENTIFICATION,
      identificationData
    )
    return response.data
  }
}

// Error types for authentication
export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string
  ) {
    super(message)
    this.name = 'AuthError'
  }
}

// Authentication error codes
export const AUTH_ERROR_CODES = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  IDENTIFICATION_REQUIRED: 'IDENTIFICATION_REQUIRED',
  IDENTIFICATION_FAILED: 'IDENTIFICATION_FAILED'
}

export type AuthErrorCode = 
  | 'INVALID_CREDENTIALS'
  | 'USER_NOT_FOUND'
  | 'EMAIL_ALREADY_EXISTS'
  | 'INVALID_TOKEN'
  | 'TOKEN_EXPIRED'
  | 'INSUFFICIENT_PERMISSIONS'
  | 'IDENTIFICATION_REQUIRED'
  | 'IDENTIFICATION_FAILED' 
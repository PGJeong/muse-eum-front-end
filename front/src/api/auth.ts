import { apiClient } from './axios'
import type { 
  LoginCredentials, 
  AuthResponse, 
  FanSignupRequest,
  ManagerSignupRequest,
  RefreshTokenRequest,
  EmailVerificationRequest,
  EmailVerificationResponse,
  VerifyEmailCodeRequest,
  User 
} from '@/types/auth'

// Authentication API endpoints
const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  FAN_SIGNUP: '/auth/signup/fan',
  MANAGER_SIGNUP: '/auth/signup/manager',
  REFRESH: '/auth/refresh',
  VERIFY: '/auth/verify',
  LOGOUT: '/auth/logout',
  VERIFY_IDENTIFICATION: '/auth/verify-identification',
  SEND_EMAIL_VERIFICATION: '/auth/send-email-verification',
  VERIFY_EMAIL_CODE: '/auth/verify-email-code'
}

// Authentication API service
export const authAPI = {
  /**
   * 로그인 API
   * 팬, 매니저, 아티스트 계정 모두 지원
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    console.log(apiClient.defaults.baseURL)
    const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.LOGIN, credentials)
    return response.data
  },

  /**
   * 팬 회원가입 API
   * 개인정보 + 본인인증 필수
   */
  async signupFan(signupData: FanSignupRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.FAN_SIGNUP, signupData)
    return response.data
  },

  /**
   * 매니저 회원가입 API
   * 기업정보 + 권한 설정
   */
  async signupManager(signupData: ManagerSignupRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.MANAGER_SIGNUP, signupData)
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
  },

  /**
   * 이메일 인증 코드 발송 API
   */
  async sendEmailVerification(email: string): Promise<EmailVerificationResponse> {
    const response = await apiClient.post<EmailVerificationResponse>(
      AUTH_ENDPOINTS.SEND_EMAIL_VERIFICATION,
      { email }
    )
    return response.data
  },

  /**
   * 이메일 인증 코드 확인 API
   */
  async verifyEmailCode(email: string, code: string): Promise<EmailVerificationResponse> {
    const response = await apiClient.post<EmailVerificationResponse>(
      AUTH_ENDPOINTS.VERIFY_EMAIL_CODE,
      { email, code }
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
  IDENTIFICATION_FAILED: 'IDENTIFICATION_FAILED',
  // Fan specific errors
  AGE_VERIFICATION_FAILED: 'AGE_VERIFICATION_FAILED',
  IDENTIFICATION_NOT_VERIFIED: 'IDENTIFICATION_NOT_VERIFIED',
  // Manager specific errors
  COMPANY_VERIFICATION_FAILED: 'COMPANY_VERIFICATION_FAILED',
  POSITION_VERIFICATION_FAILED: 'POSITION_VERIFICATION_FAILED'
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
  | 'AGE_VERIFICATION_FAILED'
  | 'IDENTIFICATION_NOT_VERIFIED'
  | 'COMPANY_VERIFICATION_FAILED'
  | 'POSITION_VERIFICATION_FAILED' 
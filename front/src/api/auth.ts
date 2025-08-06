import { apiClient } from './axios'
import type { 
  LoginCredentials, 
  AuthResponse, 
  FanSignupRequest,
  ManagerSignupRequest,
  EmailVerificationResponse,
  User,
  MyPageData,
  MyPageUpdateRequest,
  PasswordChangeRequest,
  NicknameCheckResponse,
  ArtistListResponse,
  ArtistSignupRequest,
  ArtistUpdateRequest
} from '@/types/auth'
import axios from 'axios'

// 인증 API 엔드포인트
const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  FAN_SIGNUP: '/auth/signup/fan',
  MANAGER_SIGNUP: '/auth/signup/manager',
  REFRESH: '/auth/refresh',
  VERIFY: '/auth/verify',
  LOGOUT: '/auth/logout',
  VERIFY_IDENTIFICATION: '/auth/verify-identification',
  SEND_EMAIL_VERIFICATION: '/auth/verify/email/send_code',
  VERIFY_EMAIL_CODE: '/auth/verify/email/check_code',
  CHECK_EMAIL_DUPLICATE: '/auth/verify/email/check_duplicate',
  // 아티스트 관리 관련 엔드포인트
  ARTIST_LIST: '/auth/inquiry/artist_list',
  ARTIST_SIGNUP: '/auth/signup/artist',
  ARTIST_UPDATE: '/auth/update/artist',
  ARTIST_DELETE: '/auth/delete/artist'
}

// 인증 API 서비스
export const authAPI = {
  /**
   * 로그인 API
   * 팬, 매니저, 아티스트 계정 모두 지원
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    
    try {
      const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.LOGIN, credentials)
      console.log('로그인 응답:', response.data)
      
      // 응답 데이터 검증
      if (!response.data || !response.data.isSuccess || !response.data.result || !response.data.result.accessToken) {
        throw new Error('서버에서 올바른 인증 정보를 받지 못했습니다.')
      }
      
      return response.data
    } catch (error) {
      console.error('로그인 API 에러:', error)
      
      // axios 에러인 경우 더 자세한 정보 제공
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.')
        } else if (error.response?.status === 404) {
          throw new Error('로그인 API를 찾을 수 없습니다.')
        } else if (error.response?.status && error.response.status >= 500) {
          throw new Error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
        } else {
          throw new Error(error.response?.data?.message || '로그인에 실패했습니다.')
        }
      }
      
      throw error
    }
  },

  /**
   * 팬 회원가입 API
   * 개인정보 + 본인인증 필수
   */
  async signupFan(signupData: FanSignupRequest): Promise<AuthResponse> {
    console.log('팬 회원가입 요청:', signupData)
    
    try {
      const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.FAN_SIGNUP, signupData)
      console.log('팬 회원가입 응답:', response.data)
      
      // 응답 데이터 검증 - 회원가입 성공 여부만 확인
      if (!response.data || !response.data.isSuccess) {
        throw new Error('서버에서 올바른 응답을 받지 못했습니다.')
      }
      
      return response.data
    } catch (error) {
      console.error('팬 회원가입 API 에러:', error)
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          throw new Error('이미 존재하는 이메일입니다.')
        } else if (error.response?.status === 400) {
          throw new Error('입력 정보가 올바르지 않습니다.')
        } else if (error.response?.status === 422) {
          throw new Error('본인인증이 완료되지 않았습니다.')
        } else {
          throw new Error(error.response?.data?.message || '회원가입에 실패했습니다.')
        }
      }
      
      throw error
    }
  },

  /**
   * 매니저 회원가입 API
   * 기업정보 + 권한 설정
   */
  async signupManager(signupData: ManagerSignupRequest): Promise<AuthResponse> {
    console.log('매니저 회원가입 요청:', signupData)
    
    try {
      // 파일 업로드가 있는 경우 FormData 사용
      let requestData: FormData | ManagerSignupRequest
      let headers: Record<string, string> = {}
      
      if (signupData.profileImg) {
        requestData = new FormData()
        requestData.append('name', signupData.name)
        requestData.append('email', signupData.email)
        requestData.append('password', signupData.password)
        requestData.append('agencyName', signupData.agencyName)
        requestData.append('groupName', signupData.groupName)
        requestData.append('profileImg', signupData.profileImg)
        headers['Content-Type'] = 'multipart/form-data'
      } else {
        requestData = {
          name: signupData.name,
          email: signupData.email,
          password: signupData.password,
          agencyName: signupData.agencyName,
          groupName: signupData.groupName
        }
      }
      
      const response = await apiClient.post<AuthResponse>(
        AUTH_ENDPOINTS.MANAGER_SIGNUP, 
        requestData,
        { headers }
      )
      console.log('매니저 회원가입 응답:', response.data)
      
      // 응답 데이터 검증 - 회원가입 성공 여부만 확인
      if (!response.data || !response.data.isSuccess) {
        throw new Error('서버에서 올바른 응답을 받지 못했습니다.')
      }
      
      return response.data
    } catch (error) {
      console.error('매니저 회원가입 API 에러:', error)
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          throw new Error('이미 존재하는 이메일입니다.')
        } else if (error.response?.status === 400) {
          throw new Error('입력 정보가 올바르지 않습니다.')
        } else if (error.response?.status === 413) {
          throw new Error('업로드 파일이 너무 큽니다.')
        } else if (error.response?.status === 415) {
          throw new Error('지원하지 않는 파일 형식입니다.')
        } else {
          throw new Error(error.response?.data?.message || '회원가입에 실패했습니다.')
        }
      }
      
      throw error
    }
  },

  /**
   * 토큰 갱신 API
   */
  async refreshToken(): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.REFRESH)
      
      // 응답 데이터 검증 (refreshToken은 쿠키로 관리되므로 accessToken만 확인)
      if (!response.data || !response.data.result || !response.data.result.accessToken) {
        throw new Error('토큰 갱신에 실패했습니다.')
      }
      
      return response.data
    } catch (error) {
      console.error('토큰 갱신 API 에러:', error)
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          throw new Error('리프레시 토큰이 유효하지 않습니다.')
        } else {
          throw new Error('토큰 갱신에 실패했습니다.')
        }
      }
      
      throw error
    }
  },

  /**
   * 토큰 검증 API
   */
  async verifyToken(): Promise<{ user: User }> {
    try {
      const response = await apiClient.get<{ user: User }>(AUTH_ENDPOINTS.VERIFY)
      
      // 응답 데이터 검증
      if (!response.data || !response.data.user) {
        throw new Error('토큰 검증에 실패했습니다.')
      }
      
      return response.data
    } catch (error) {
      console.error('토큰 검증 API 에러:', error)
      throw error
    }
  },

  /**
   * 로그아웃 API
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post(AUTH_ENDPOINTS.LOGOUT, {}, {
        validateStatus: (status) => {
          return status === 200 || status === 401 || status === 400
        }
      })
    } catch (error) {
      // 401, 400 에러는 이미 세션이 만료되었거나 인증되지 않은 상태이므로 무시
      console.error('로그아웃 API 에러:', error)
      // 다른 에러의 경우에도 클라이언트에서 토큰을 제거하므로 에러를 던지지 않음
    }
  },

  /**
   * 본인인증 API (팬 계정용)
   */
  async verifyIdentification(identificationData: {
    method: 'ID_CARD' | 'FACE_RECOGNITION'
    data: string // Base64 encoded image or document
  }): Promise<{ verified: boolean }> {
    try {
      const response = await apiClient.post<{ verified: boolean }>(
        AUTH_ENDPOINTS.VERIFY_IDENTIFICATION,
        identificationData
      )
      return response.data
    } catch (error) {
      console.error('본인인증 API 에러:', error)
      throw error
    }
  }
}

// 마이페이지 관련 API
export const getMyPageData = async (): Promise<MyPageData> => {
  const response = await apiClient.get('/api/mypage')
  return response.data
}

export const updateMyPageData = async (data: MyPageUpdateRequest): Promise<MyPageData> => {
  const formData = new FormData()
  
  // 일반 필드들 추가
  if (data.nickname) formData.append('nickname', data.nickname)
  if (data.email) formData.append('email', data.email)
  if (data.language) formData.append('language', data.language)
  if (data.groupName) formData.append('groupName', data.groupName)
  
  // 파일 필드들 추가
  if (data.groupImage) formData.append('groupImage', data.groupImage)
  if (data.artistImage) formData.append('artistImage', data.artistImage)
  
  const response = await apiClient.put('/api/mypage', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

export const changePassword = async (data: PasswordChangeRequest): Promise<void> => {
  await apiClient.put('/api/mypage/password', data)
}

export const checkNickname = async (nickname: string): Promise<NicknameCheckResponse> => {
  const response = await apiClient.post('/api/mypage/check-nickname', { nickname })
  return response.data
}

// 인증 에러 타입
export class AuthError extends Error {
  public statusCode: number
  public code?: string

  constructor(
    message: string,
    statusCode: number,
    code?: string
  ) {
    super(message)
    this.name = 'AuthError'
    this.statusCode = statusCode
    this.code = code
  }
}

// 인증 에러 코드
export const AUTH_ERROR_CODES = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  IDENTIFICATION_REQUIRED: 'IDENTIFICATION_REQUIRED',
  IDENTIFICATION_FAILED: 'IDENTIFICATION_FAILED',
  // 팬 전용 에러
  AGE_VERIFICATION_FAILED: 'AGE_VERIFICATION_FAILED',
  IDENTIFICATION_NOT_VERIFIED: 'IDENTIFICATION_NOT_VERIFIED',
  // 매니저 전용 에러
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

// 이메일 인증 관련 API
export const sendVerificationCode = async (email: string): Promise<EmailVerificationResponse> => {
  try {
    const response = await apiClient.post<EmailVerificationResponse>(
      AUTH_ENDPOINTS.SEND_EMAIL_VERIFICATION, 
      { email }
    )
    
    // 응답 데이터 검증
    if (!response.data) {
      throw new Error('서버에서 올바른 응답을 받지 못했습니다.')
    }
    
    console.log('이메일 인증 코드 발송 응답:', response.data)
    return response.data
  } catch (error) {
    console.error('이메일 인증 코드 발송 에러:', error)
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 400) {
        throw new Error('올바르지 않은 이메일 형식입니다.')
      } else if (error.response?.status === 429) {
        throw new Error('너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.')
      } else if (error.response?.status === 500) {
        throw new Error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
      } else {
        throw new Error(error.response?.data?.message || '인증 코드 발송에 실패했습니다.')
      }
    }
    
    throw error
  }
}

export const verifyEmailCode = async (email: string, code: string): Promise<EmailVerificationResponse> => {
  try {
    const response = await apiClient.post<EmailVerificationResponse>(
      AUTH_ENDPOINTS.VERIFY_EMAIL_CODE, 
      { email, code }
    )
    
    // 응답 데이터 검증
    if (!response.data) {
      throw new Error('서버에서 올바른 응답을 받지 못했습니다.')
    }
    
    console.log('이메일 인증 코드 검증 응답:', response.data)
    return response.data
  } catch (error) {
    console.error('이메일 인증 코드 검증 에러:', error)
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 400) {
        throw new Error('인증 코드가 올바르지 않습니다.')
      } else if (error.response?.status === 404) {
        throw new Error('인증 코드가 만료되었습니다.')
      } else if (error.response?.status === 500) {
        throw new Error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
      } else {
        throw new Error(error.response?.data?.message || '인증 코드 검증에 실패했습니다.')
      }
    }
    
    throw error
  }
}

/**
 * 이메일 중복 확인 API
 */
export const checkEmailDuplicate = async (email: string): Promise<{ isSuccess: boolean; message?: string }> => {
  try {
    const response = await apiClient.post<{ isSuccess: boolean; message?: string }>(
      AUTH_ENDPOINTS.CHECK_EMAIL_DUPLICATE,
      { email }
    )
    
    console.log('이메일 중복 확인 응답:', response.data)
    return response.data
  } catch (error) {
    console.error('이메일 중복 확인 에러:', error)
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 400) {
        throw new Error('올바르지 않은 이메일 형식입니다.')
      } else if (error.response?.status === 500) {
        throw new Error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
      } else {
        throw new Error(error.response?.data?.message || '이메일 중복 확인에 실패했습니다.')
      }
    }
    
    throw error
  }
}

// 아티스트 관리 관련 API
export const artistAPI = {
  /**
   * 아티스트 목록 조회
   */
  async getArtistList(): Promise<ArtistListResponse> {
    try {
      const response = await apiClient.get(AUTH_ENDPOINTS.ARTIST_LIST)
      console.log('아티스트 목록 조회 응답:', response.data)
      return response.data
    } catch (error) {
      console.error('아티스트 목록 조회 에러:', error)
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          throw new Error('인증이 필요합니다.')
        } else if (error.response?.status === 403) {
          throw new Error('매니저 권한이 필요합니다.')
        } else {
          throw new Error(error.response?.data?.message || '아티스트 목록 조회에 실패했습니다.')
        }
      }
      
      throw error
    }
  },

  /**
   * 아티스트 등록
   */
  async signupArtist(signupData: ArtistSignupRequest): Promise<{ success: boolean; message: string }> {
    try {
      const formData = new FormData()
      formData.append('name', signupData.name)
      formData.append('email', signupData.email)
      
      if (signupData.profileImage) {
        formData.append('profileImage', signupData.profileImage)
      }
      
      const response = await apiClient.post(AUTH_ENDPOINTS.ARTIST_SIGNUP, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      
      console.log('아티스트 등록 응답:', response.data)
      return response.data
    } catch (error) {
      console.error('아티스트 등록 에러:', error)
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 400) {
          throw new Error('입력 정보가 올바르지 않습니다.')
        } else if (error.response?.status === 409) {
          throw new Error('이미 존재하는 이메일입니다.')
        } else if (error.response?.status === 413) {
          throw new Error('업로드 파일이 너무 큽니다.')
        } else if (error.response?.status === 415) {
          throw new Error('지원하지 않는 파일 형식입니다.')
        } else {
          throw new Error(error.response?.data?.message || '아티스트 등록에 실패했습니다.')
        }
      }
      
      throw error
    }
  },

  /**
   * 아티스트 정보 수정
   */
  async updateArtist(updateData: ArtistUpdateRequest): Promise<{ success: boolean; message: string }> {
    try {
      const formData = new FormData()
      formData.append('uuid', updateData.uuid)
      
      if (updateData.name) formData.append('name', updateData.name)
      if (updateData.email) formData.append('email', updateData.email)
      if (updateData.profileImage) formData.append('profileImage', updateData.profileImage)
      
      const response = await apiClient.put(AUTH_ENDPOINTS.ARTIST_UPDATE, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      
      console.log('아티스트 수정 응답:', response.data)
      return response.data
    } catch (error) {
      console.error('아티스트 수정 에러:', error)
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 400) {
          throw new Error('입력 정보가 올바르지 않습니다.')
        } else if (error.response?.status === 404) {
          throw new Error('아티스트를 찾을 수 없습니다.')
        } else if (error.response?.status === 409) {
          throw new Error('이미 존재하는 이메일입니다.')
        } else {
          throw new Error(error.response?.data?.message || '아티스트 수정에 실패했습니다.')
        }
      }
      
      throw error
    }
  },

  /**
   * 아티스트 삭제
   */
  async deleteArtist(uuid: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.delete(`${AUTH_ENDPOINTS.ARTIST_DELETE}/${uuid}`)
      console.log('아티스트 삭제 응답:', response.data)
      return response.data
    } catch (error) {
      console.error('아티스트 삭제 에러:', error)
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error('아티스트를 찾을 수 없습니다.')
        } else if (error.response?.status === 403) {
          throw new Error('삭제 권한이 없습니다.')
        } else {
          throw new Error(error.response?.data?.message || '아티스트 삭제에 실패했습니다.')
        }
      }
      
      throw error
    }
  }
} 
// Authentication related types
export type UserType = 'fan' | 'artist' | 'manager'

export interface BaseUser {
  uuid: string
  name: string
  email: string
  userType: UserType
  role: string // JWT 토큰에서 추출한 역할 (대문자)
  createdAt: string
  updatedAt: string
}

export interface Fan extends BaseUser {
  userType: 'fan'
  birthDate: string
  identificationVerified: boolean
  identificationMethod?: 'ID_CARD' | 'FACE_RECOGNITION'
  language: string // ISO 639-1 language code (ko, en, ja, zh)
  events: string[] // Event IDs
}

export interface Artist extends BaseUser {
  userType: 'artist'
  artistName: string
  groupName: string
  profileImageUrl?: string
  bio?: string
  events: string[] // Event IDs
}

export interface Manager extends BaseUser {
  userType: 'manager'
  managedEvents: string[] // Event IDs
  permissions: ManagerPermission[]
  companyName?: string
  position?: string
}

export interface AuthResult {
  accessToken: string
  refreshToken?: string
  user?: User
  expiresAt?: string
}

export interface ApiResponse<T> {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: T
}

export type ManagerPermission = 
  | 'event:create'
  | 'event:update' 
  | 'event:delete'
  | 'artist:manage'
  | 'fan:manage'

// Authentication request/response types
export interface LoginCredentials {
  email: string
  password: string
}


export interface RefreshTokenRequest {
  refreshToken: string
}

// Email verification types
export interface EmailVerificationRequest {
  email: string
}

export interface EmailVerificationCodeRequest {
  email: string
  code: string
}

export interface EmailVerificationResponse {
  isSuccess: boolean
  message?: string
  result?: {
    verified?: boolean
    email?: string
  } | null
  // 서버 응답 구조에 따라 추가 필드들
  code?: number
  httpStatus?: string
}

export interface EmailVerificationState {
  isVerified: boolean
  isSending: boolean
  isChecking: boolean
  error: string | null
  successMessage: string | null
  remainingTime: number | null
}

// Separate signup request types for better type safety and API clarity
export interface FanSignupRequest {
  name: string
  email: string
  password: string
  birthDate: string // Required for age verification
  identificationVerified: boolean // Required for KYC compliance
  language: string
}

export interface ManagerSignupRequest {
  name: string
  email: string
  password: string
  agencyName: string // 소속사명 추가
  groupName: string // Required for group identification
  profileImg?: File // 그룹 이미지를 profileImg로 변경
}

// Legacy type for backward compatibility (if needed)
export interface SignupRequest {
  userType: UserType
  name: string
  email: string
  password: string
  phoneNumber: string
  // Fan specific fields
  birthDate?: string
  identificationVerified?: boolean
  // Manager specific fields
  companyName?: string
  position?: string
}

// Type guards
export const isArtist = (user: User): user is Artist => {
  return user.userType === 'artist'
}

export const isFan = (user: User): user is Fan => {
  return user.userType === 'fan'
}

export const isManager = (user: User): user is Manager => {
  return user.userType === 'manager'
}

// 기본 사용자 타입 (토큰에서 생성할 때 사용)
export interface BaseUserInfo {
  uuid: string
  name: string
  email: string
  userType: UserType
  role: string
  createdAt: string
  updatedAt: string
}

// Union type for all user types
export type User = Fan | Artist | Manager | BaseUserInfo 

export type AuthResponse = ApiResponse<AuthResult>

// 마이페이지 관련 타입들 - API 스펙에 맞게 업데이트
export interface MyPageData {
  name: string
  email: string
  type: 'FAN' | 'MANAGER' | 'ARTIST'
  provider: 'NONE' | 'GOOGLE' | 'KAKAO' | 'NAVER'
  // FAN 전용 필드
  fan?: {
    nickname: string
    language: string
    phone: string
    birthDate: string
  }
  // MANAGER 전용 필드
  manager?: {
    agencyName: string
    groupName: string
    profileImg: string
  }
  // ARTIST 전용 필드 (읽기 전용)
  artist?: {
    // 아티스트는 수정 불가
  }
}

export interface MyPageUpdateRequest {
  // FAN 수정 가능 필드
  nickname?: string
  language?: string
  // MANAGER 수정 가능 필드
  agencyName?: string
  groupName?: string
  profileImg?: File | string // File 객체(새 이미지) 또는 string(기존 이미지 URL)
}

export interface PasswordChangeRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface NicknameCheckRequest {
  nickname: string
}

export interface NicknameCheckResponse {
  available: boolean
  message?: string
}

// 마이페이지 API 응답 타입
export interface MyPageResponse extends ApiResponse<MyPageData> {}

// 닉네임 중복 확인 API 응답 타입
export interface NicknameDuplicateResponse extends ApiResponse<{
  available: boolean
  message?: string
}> {}

// 아티스트 관리 관련 타입들
export interface ArtistInfo {
  uuid: string
  name: string
  email: string
  profileImg?: string // 서버 응답에서는 profileImg로 오므로 수정
  createdAt?: string
  updatedAt?: string
}

export interface ArtistListResult {
  agencyName: string | null
  groupName: string
  content: ArtistInfo[] // 서버 응답에서는 content 배열로 오므로 수정
}

export interface ArtistListResponse extends ApiResponse<ArtistListResult> {
  // ApiResponse를 상속하여 서버 응답 구조와 일치
}

export interface ArtistSignupRequest {
  name: string
  email: string
  profileImage?: File
}

export interface ArtistUpdateRequest {
  uuid: string
  name?: string
  email?: string
  profileImage?: File
}

export interface ArtistDeleteRequest {
  uuid: string
}



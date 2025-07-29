// Authentication related types
export type UserType = 'fan' | 'artist' | 'manager'

export interface BaseUser {
  uuid: string
  name: string
  email: string
  userType: UserType
  createdAt: string
  updatedAt: string
}

export interface Fan extends BaseUser {
  userType: 'fan'
  birthDate: string
  identificationVerified: boolean
  identificationMethod?: 'ID_CARD' | 'FACE_RECOGNITION'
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

export interface AuthResponse {
  token: string
  refreshToken: string
  user: User
  expiresAt: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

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

// Union type for all user types
export type User = Fan | Artist | Manager 
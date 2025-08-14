import type { User } from '@/types/auth'

function normalizeRole(role?: string): string {
  if (!role) return ''
  return role.replace(/^ROLE_/i, '').toUpperCase()
}

/**
 * 사용자 역할 관련 유틸리티 함수들
 */

/**
 * 사용자가 팬인지 확인합니다.
 * @param user 사용자 객체
 * @returns 팬이면 true
 */
export function isFan(user: User): boolean {
  if (!user) return false
  
  // role 필드를 기준으로 확인 (대문자)
  const normalizedRole = user.role?.toUpperCase()
  return normalizedRole === 'FAN' || normalizedRole === 'ROLE_FAN'
}

/**
 * 사용자가 매니저인지 확인합니다.
 * @param user 사용자 객체
 * @returns 매니저이면 true
 */
export function isManager(user: User): boolean {
  if (!user) return false
  
  // role 필드를 기준으로 확인 (대문자)
  const normalizedRole = user.role?.toUpperCase()
  return normalizedRole === 'MANAGER' || normalizedRole === 'ROLE_MANAGER'
}

/**
 * 사용자가 아티스트인지 확인합니다.
 * @param user 사용자 객체
 * @returns 아티스트이면 true
 */
export function isArtist(user: User): boolean {
  if (!user) return false
  
  // role 필드를 기준으로 확인 (대문자)
  const normalizedRole = user.role?.toUpperCase()
  return normalizedRole === 'ARTIST' || normalizedRole === 'ROLE_ARTIST'
}

/**
 * 사용자의 역할을 대문자로 반환합니다.
 * @param user 사용자 객체
 * @returns 역할 (대문자)
 */
export function getUserRole(user: User): string {
  if (!user) return ''
  return user.role?.toUpperCase() || ''
}

/**
 * 사용자가 특정 역할을 가지고 있는지 확인합니다.
 * @param user 사용자 객체
 * @param role 확인할 역할
 * @returns 해당 역할이면 true
 */
export function hasRole(user: User, role: string): boolean {
  return getUserRole(user) === role.toUpperCase()
}

/**
 * 사용자가 여러 역할 중 하나를 가지고 있는지 확인합니다.
 * @param user 사용자 객체
 * @param roles 확인할 역할 배열
 * @returns 해당 역할 중 하나라도 있으면 true
 */
export function hasAnyRole(user: User, roles: string[]): boolean {
  const userRole = getUserRole(user)
  return roles.some(role => role.toUpperCase() === userRole)
}

/**
 * 사용자가 모든 역할을 가지고 있는지 확인합니다.
 * @param user 사용자 객체
 * @param roles 확인할 역할 배열
 * @returns 모든 역할을 가지고 있으면 true
 */
export function hasAllRoles(user: User, roles: string[]): boolean {
  const userRole = getUserRole(user)
  return roles.every(role => role.toUpperCase() === userRole)
} 
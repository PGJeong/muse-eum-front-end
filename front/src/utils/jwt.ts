/**
 * JWT 토큰 디코딩 유틸리티
 */

export interface JWTPayload {
  uuid: string
  role: string
  iat: number
  exp: number
}

/**
 * JWT 토큰을 디코딩하여 payload를 반환합니다.
 * @param token JWT 토큰
 * @returns 디코딩된 payload
 */
export function decodeJWT(token: string): JWTPayload | null {
  try {
    // JWT 토큰은 header.payload.signature 형식
    const parts = token.split('.')
    if (parts.length !== 3) {
      console.error('유효하지 않은 JWT 토큰 형식')
      return null
    }

    // payload 부분을 디코딩
    const payload = parts[1]
    const decodedPayload = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const parsedPayload = JSON.parse(decodedPayload)
    
    return parsedPayload
  } catch (error) {
    console.error('JWT 토큰 디코딩 실패:', error)
    return null
  }
}

/**
 * JWT 토큰에서 사용자 역할을 추출합니다.
 * @param token JWT 토큰
 * @returns 사용자 역할 (대문자)
 */
export function extractRoleFromToken(token: string): string | null {
  const payload = decodeJWT(token)
  return payload?.role || null
}

/**
 * JWT 토큰에서 사용자 UUID를 추출합니다.
 * @param token JWT 토큰
 * @returns 사용자 UUID
 */
export function extractUUIDFromToken(token: string): string | null {
  const payload = decodeJWT(token)
  return payload?.uuid || null
}

/**
 * JWT 토큰의 만료 시간을 확인합니다.
 * @param token JWT 토큰
 * @returns 토큰이 유효하면 true, 만료되었으면 false
 */
export function isTokenValid(token: string): boolean {
  const payload = decodeJWT(token)
  if (!payload) return false
  
  const currentTime = Math.floor(Date.now() / 1000)
  return payload.exp > currentTime
} 
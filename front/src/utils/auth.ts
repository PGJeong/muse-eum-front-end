// src/utils/auth.ts

/**
 * LocalStorage에서 사용자 역할 가져오기
 */
export const getUserRole = (): string | null => {
  try {
    const authStorage = localStorage.getItem('auth-storage')
    if (!authStorage) {
      console.warn('auth-storage가 LocalStorage에 없습니다')
      return null
    }

    const authData = JSON.parse(authStorage)
    const userRole = authData?.state?.user?.role

    if (!userRole) {
      console.warn('사용자 role 정보를 찾을 수 없습니다')
      return null
    }

    console.log('현재 사용자 role:', userRole)
    return userRole
  } catch (error) {
    console.error('사용자 role 가져오기 실패:', error)
    return null
  }
}

/**
 * 현재 사용자가 아티스트인지 확인
 */
export const isArtist = (): boolean => {
  const role = getUserRole()
  return role === 'ARTIST'
}

/**
 * 현재 사용자가 팬인지 확인
 */
export const isFan = (): boolean => {
  const role = getUserRole()
  return role === 'FAN'
}

/**
 * 사용자 정보 전체 가져오기 (디버깅용)
 */
export const getUserInfo = () => {
  try {
    const authStorage = localStorage.getItem('auth-storage')
    if (!authStorage) return null

    const authData = JSON.parse(authStorage)
    return authData?.state?.user
  } catch (error) {
    console.error('사용자 정보 가져오기 실패:', error)
    return null
  }
}

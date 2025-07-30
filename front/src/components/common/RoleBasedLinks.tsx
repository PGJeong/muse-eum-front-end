import React from 'react'
import { isFan, isManager, isArtist } from '@/utils/role'
import type { User } from '@/types/auth'
import NavLink from './NavLink'

interface RoleBasedLinksProps {
  user: User
  isMobile?: boolean
  onLinkClick?: () => void
}

const RoleBasedLinks: React.FC<RoleBasedLinksProps> = ({ 
  user, 
  isMobile = false,
  onLinkClick 
}) => {
  const handleClick = () => {
    if (onLinkClick) {
      onLinkClick()
    }
  }

  return (
    <>
      {isManager(user) && (
        <NavLink
          to="/manage"
          isMobile={isMobile}
          onClick={handleClick}
        >
          관리
        </NavLink>
      )}
      {isFan(user) && (
        <NavLink
          to="/my-events"
          isMobile={isMobile}
          onClick={handleClick}
        >
          내 이벤트
        </NavLink>
      )}
      {isArtist(user) && (
        <NavLink
          to="/artist-dashboard"
          isMobile={isMobile}
          onClick={handleClick}
        >
          아티스트 대시보드
        </NavLink>
      )}
    </>
  )
}

export default RoleBasedLinks 
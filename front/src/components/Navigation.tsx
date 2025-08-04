import React, { useState } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import Logo from '@/components/common/Logo'
import NavLink from '@/components/common/NavLink'
import UserInfo from '@/components/common/UserInfo'
import AuthButtons from '@/components/common/AuthButtons'
import RoleBasedLinks from '@/components/common/RoleBasedLinks'
import MobileMenuButton from '@/components/common/MobileMenuButton'

const Navigation: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuthStore()

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('로그아웃 실패:', error)
    }
  }

  return (
    <nav className="bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <div className="flex-shrink-0">
            <Logo />
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <NavLink to="/">홈</NavLink>
            <NavLink to="/events">이벤트</NavLink>
            <NavLink to="/artists">아티스트</NavLink>
            {isAuthenticated && user && <RoleBasedLinks user={user} />}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {!isAuthenticated ? (
              <AuthButtons
                isAuthenticated={isAuthenticated}
                onLogout={handleLogout}
              />
            ) : (
              <div className="flex items-center space-x-4">
                <UserInfo user={user!} />
                <AuthButtons
                  isAuthenticated={isAuthenticated}
                  onLogout={handleLogout}
                />
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <MobileMenuButton
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white/95 backdrop-blur-md rounded-lg mt-2 shadow-lg border border-gray-200/50">
              <NavLink
                to="/"
                isMobile
                onClick={() => setIsMobileMenuOpen(false)}
              >
                홈
              </NavLink>
              <NavLink
                to="/events"
                isMobile
                onClick={() => setIsMobileMenuOpen(false)}
              >
                이벤트
              </NavLink>
              <NavLink
                to="/artists"
                isMobile
                onClick={() => setIsMobileMenuOpen(false)}
              >
                아티스트
              </NavLink>
              {isAuthenticated && user && (
                <RoleBasedLinks
                  user={user}
                  isMobile
                  onLinkClick={() => setIsMobileMenuOpen(false)}
                />
              )}
              <div className="pt-4 pb-3 border-t border-gray-200">
                {!isAuthenticated ? (
                  <AuthButtons
                    isAuthenticated={isAuthenticated}
                    onLogout={handleLogout}
                    isMobile
                  />
                ) : (
                  <div className="space-y-2">
                    <UserInfo user={user!} isMobile />
                    <AuthButtons
                      isAuthenticated={isAuthenticated}
                      onLogout={() => {
                        handleLogout()
                        setIsMobileMenuOpen(false)
                      }}
                      isMobile
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navigation

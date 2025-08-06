import React, { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { useNavigate } from 'react-router-dom'
import Logo from '@/components/common/Logo'
import NavLink from '@/components/common/NavLink'
import AuthButtons from '@/components/common/AuthButtons'
import MobileMenuButton from '@/components/common/MobileMenuButton'

const Navigation: React.FC = () => {
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isManagerMenuOpen, setIsManagerMenuOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuthStore()
  const managerMenuRef = useRef<HTMLDivElement>(null)

  const handleLogout = async () => {
    try {
      await logout()
      // 로그아웃 후 홈페이지로 이동
      navigate('/')
    } catch (error) {
      console.error('로그아웃 실패:', error)
    }
  }

  const isManager = user?.role === 'MANAGER'

  // 드롭다운 메뉴 외부 클릭 감지
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        managerMenuRef.current &&
        !managerMenuRef.current.contains(event.target as Node)
      ) {
        setIsManagerMenuOpen(false)
      }
    }

    if (isManagerMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isManagerMenuOpen])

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

            {/* 팬/아티스트 전용 입장하기 메뉴 */}
            {isAuthenticated && !isManager && (
              <NavLink to="/enter">입장하기</NavLink>
            )}

            {/* 매니저 전용 메뉴 */}
            {isAuthenticated && isManager && (
              <>
                <NavLink to="/manager/chat">1:1 채팅</NavLink>
                <div className="relative" ref={managerMenuRef}>
                  <button
                    onClick={() => setIsManagerMenuOpen(!isManagerMenuOpen)}
                    className="flex items-center space-x-1 px-3 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    <span>내 그룹</span>
                    <svg
                      className={`w-4 h-4 transition-transform ${isManagerMenuOpen ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {/* 드롭다운 메뉴 */}
                  {isManagerMenuOpen && (
                    <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50">
                      <NavLink
                        to="/manager/artists"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsManagerMenuOpen(false)}
                      >
                        아티스트 관리
                      </NavLink>
                      <NavLink
                        to="/manager/events"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsManagerMenuOpen(false)}
                      >
                        나의 이벤트
                      </NavLink>
                    </div>
                  )}
                </div>
              </>
            )}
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

              {/* 모바일 팬/아티스트 전용 입장하기 메뉴 */}
              {isAuthenticated && !isManager && (
                <NavLink
                  to="/enter"
                  isMobile
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  입장하기
                </NavLink>
              )}

              {/* 모바일 매니저 메뉴 */}
              {isAuthenticated && isManager && (
                <>
                  <NavLink
                    to="/manager/chat"
                    isMobile
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    1:1 채팅
                  </NavLink>
                  <div className="pt-2 pb-1 border-t border-gray-200">
                    <div className="px-3 py-2 text-sm font-medium text-gray-500">
                      내 그룹
                    </div>
                    <NavLink
                      to="/manager/artists"
                      isMobile
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      아티스트 관리
                    </NavLink>
                    <NavLink
                      to="/manager/events"
                      isMobile
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      나의 이벤트
                    </NavLink>
                  </div>
                </>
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

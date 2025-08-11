import React, { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { useNavigate } from 'react-router-dom'
import AuthButtons from '@/components/common/AuthButtons'
import MobileMenuButton from '@/components/common/MobileMenuButton'

const Navigation: React.FC = () => {
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isManagerMenuOpen, setIsManagerMenuOpen] = useState(false)
  const [showNav, setShowNav] = useState(false)
  const { user, isAuthenticated, logout } = useAuthStore()
  const managerMenuRef = useRef<HTMLDivElement>(null)

  // 스크롤 감지하여 네비게이션 표시/숨김
  useEffect(() => {
    const handleScroll = (event: Event) => {
      const target = event.target as HTMLElement
      if (target) {
        const scrollY = target.scrollTop
        // 50px 이상 스크롤하면 네비게이션 표시
        setShowNav(scrollY > 50)
        console.log('스크롤 위치:', scrollY, '네비 표시:', scrollY > 50) // 디버그용
      }
    }

    let scrollContainer: Element | null = null

    // 여러 방법으로 스크롤 컨테이너 찾기
    const findScrollContainer = () => {
      // 방법 1: 클래스 조합으로 찾기
      scrollContainer = document.querySelector(
        '.snap-y.snap-mandatory.overflow-y-scroll',
      )
      if (scrollContainer) return scrollContainer

      // 방법 2: 각각의 클래스로 찾기
      scrollContainer = document.querySelector('.snap-y')
      if (scrollContainer) return scrollContainer

      // 방법 3: overflow-y-scroll만으로 찾기
      scrollContainer = document.querySelector('.overflow-y-scroll')
      if (scrollContainer) return scrollContainer

      // 방법 4: z-10 클래스를 가진 스크롤 가능한 div (HomePage의 메인 컨테이너)
      scrollContainer = document.querySelector(
        '.relative.z-10[style*="scroll-behavior"]',
      )
      if (scrollContainer) return scrollContainer

      // 방법 5: 높이가 screen이고 overflow가 scroll인 요소
      const elements = document.querySelectorAll('div')
      for (const element of elements) {
        const styles = window.getComputedStyle(element)
        if (styles.overflowY === 'scroll' && styles.height === '100vh') {
          scrollContainer = element
          return scrollContainer
        }
      }

      console.log('스크롤 컨테이너를 찾을 수 없습니다')
      return null
    }

    // DOM이 완전히 로드된 후 실행
    const initScrollListener = () => {
      const container = findScrollContainer()
      if (container) {
        console.log('스크롤 컨테이너 발견:', container)
        container.addEventListener('scroll', handleScroll, { passive: true })
        return container
      }
      return null
    }

    // 여러 시점에서 시도
    let foundContainer: Element | null = null

    // 즉시 시도
    foundContainer = initScrollListener()

    // 100ms 후 재시도
    const timer1 = setTimeout(() => {
      if (!foundContainer) {
        foundContainer = initScrollListener()
      }
    }, 100)

    // 500ms 후 재시도
    const timer2 = setTimeout(() => {
      if (!foundContainer) {
        foundContainer = initScrollListener()
      }
    }, 500)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      if (foundContainer) {
        foundContainer.removeEventListener('scroll', handleScroll)
      }
    }
  }, [])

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

  const NavLink: React.FC<{
    to: string
    children: React.ReactNode
    onClick?: () => void
    className?: string
    isMobile?: boolean
  }> = ({ to, children, onClick, className = '', isMobile = false }) => {
    const handleClick = () => {
      navigate(to)
      if (onClick) onClick()
    }

    if (isMobile) {
      return (
        <button
          onClick={handleClick}
          className={`block w-full text-left px-4 py-3 text-black hover:bg-gray-50 transition-colors ${className}`}
        >
          {children}
        </button>
      )
    }

    return (
      <button
        onClick={handleClick}
        className={`text-black hover:text-gray-600 transition-colors font-medium ${className}`}
      >
        {children}
      </button>
    )
  }

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 font-sans transition-all duration-500 ease-in-out ${
        showNav
          ? 'bg-white/95 backdrop-blur-md shadow-lg translate-y-0'
          : 'bg-transparent -translate-y-full'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center" style={{ height: '11vh' }}>
          {/* Logo */}
          <div className="flex-shrink-0">
            <button onClick={() => navigate('/')} className="flex items-center">
              <img
                src="/src/assets/muse-eum-black.png"
                alt="MUSE:EUM"
                className="h-8 w-auto"
              />
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-12 ml-16">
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
                    className="flex items-center space-x-1 text-black hover:text-gray-600 transition-colors font-medium"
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
                    <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-2 z-50">
                      <NavLink
                        to="/manager/artists"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        onClick={() => setIsManagerMenuOpen(false)}
                      >
                        아티스트 관리
                      </NavLink>
                      <NavLink
                        to="/manager/events"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        onClick={() => setIsManagerMenuOpen(false)}
                      >
                        나의 이벤트
                      </NavLink>
                    </div>
                  )}
                </div>
              </>
            )}

            <NavLink to="/photo-book">포토북</NavLink>
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center ml-auto">
            <AuthButtons
              isAuthenticated={isAuthenticated}
              onLogout={handleLogout}
            />
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden ml-auto">
            <MobileMenuButton
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100">
            <div className="py-2 space-y-1 bg-white/90 backdrop-blur-md">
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
                  <div className="border-t border-gray-100 mt-2 pt-2">
                    <div className="px-4 py-2 text-sm font-medium text-gray-500">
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

              <NavLink
                to="/photo-book"
                isMobile
                onClick={() => setIsMobileMenuOpen(false)}
              >
                포토북
              </NavLink>

              <div className="border-t border-gray-100 pt-2 mt-2">
                <AuthButtons
                  isAuthenticated={isAuthenticated}
                  onLogout={() => {
                    handleLogout()
                    setIsMobileMenuOpen(false)
                  }}
                  isMobile
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navigation

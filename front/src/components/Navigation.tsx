import React, { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { isManager, isFan } from '@/utils/role'
import { useNavigate, useLocation } from 'react-router-dom'
import AuthButtons from '@/components/common/AuthButtons'
import MobileMenuButton from '@/components/common/MobileMenuButton'
import museEumBlackLogo from '@/assets/muse-eum-black.png'

const Navigation: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isManagerMenuOpen, setIsManagerMenuOpen] = useState(false)
  const [showNav, setShowNav] = useState(false)
  const [logoError, setLogoError] = useState(false)
  const { user, isAuthenticated, logout } = useAuthStore()
  const managerMenuRef = useRef<HTMLDivElement>(null)

  // 네비게이션 바 표시/숨김 로직
  useEffect(() => {
    const hideNavigationPaths = [
      '/login',
      '/signup',
    ]
    
    // 동적 경로 패턴들
    const hideNavigationPatterns = [
      /^\/waiting-room\/.*$/,
      /^\/video-room\/.*$/,
      /^\/artist-video-room\/.*$/,
    ]
    
    const isHomePage = location.pathname === '/'
    const shouldHideNav = hideNavigationPaths.includes(location.pathname) || 
                         hideNavigationPatterns.some(pattern => pattern.test(location.pathname))
    
    if (shouldHideNav) {
      // 특정 페이지에서는 네비게이션 바 완전 숨김
      setShowNav(false)
      // Hero Section 상태는 더 이상 필요하지 않음
      return
    }
    
    if (!isHomePage) {
      // 홈페이지가 아니면 항상 표시
      setShowNav(true)
      // Hero Section 상태는 더 이상 필요하지 않음
      return
    }

    // 홈페이지인 경우 스크롤 감지
    const handleScroll = () => {
      const scrollContainer = document.querySelector('.snap-y.snap-mandatory.overflow-y-scroll')
      if (!scrollContainer) return

      const scrollY = scrollContainer.scrollTop
      const isInHero = scrollY < 100 // Hero Section 기준점
      
      setShowNav(!isInHero) // Hero Section에 있으면 숨김, 벗어나면 표시
    }

    // 스크롤 컨테이너를 찾고 초기 상태 설정
    const initializeNavigation = () => {
      const scrollContainer = document.querySelector('.snap-y.snap-mandatory.overflow-y-scroll')
      if (scrollContainer) {
        // 초기 상태 설정
        handleScroll()
        // 이벤트 리스너 등록
        scrollContainer.addEventListener('scroll', handleScroll, { passive: true })
        return scrollContainer
      }
      return null
    }

    // 여러 시점에서 초기화 시도
    let scrollContainer = initializeNavigation()
    
    // DOM이 완전히 로드되지 않았을 경우를 위한 재시도
    const retryTimers: NodeJS.Timeout[] = []
    
    if (!scrollContainer) {
      [100, 300, 500].forEach(delay => {
        const timer = setTimeout(() => {
          if (!scrollContainer) {
            scrollContainer = initializeNavigation()
          }
        }, delay)
        retryTimers.push(timer)
      })
    }

    return () => {
      // 타이머 정리
      retryTimers.forEach(timer => clearTimeout(timer))
      
      // 이벤트 리스너 정리
      if (scrollContainer) {
        scrollContainer.removeEventListener('scroll', handleScroll)
      }
    }
  }, [location.pathname])

  // 페이지 전환 후 즉시 스크롤 위치 체크
  useEffect(() => {
    if (location.pathname === '/') {
      // 홈페이지로 돌아왔을 때 현재 스크롤 위치 즉시 확인
      const timer = setTimeout(() => {
        const scrollContainer = document.querySelector('.snap-y.snap-mandatory.overflow-y-scroll')
        if (scrollContainer) {
          const scrollY = scrollContainer.scrollTop
          const isInHero = scrollY < 100
          setShowNav(!isInHero)
        }
      }, 50) // 매우 빠른 체크

      return () => clearTimeout(timer)
    }
  }, [location])

  const handleLogout = async () => {
    try {
      await logout()
      // 로그아웃 후 홈페이지로 이동
      navigate('/')
    } catch (error) {
      console.error('로그아웃 실패:', error)
    }
  }

  const isManagerUser = user ? isManager(user) : false
  const isFanUser = user ? isFan(user) : false

  // 디버깅을 위한 로그 (개발 환경에서만)
  if (process.env.NODE_ENV === 'development') {
    console.log('Navigation Debug:', {
      user,
      isAuthenticated,
      userRole: user?.role,
      userType: user?.userType,
      isManagerUser,
      isFanUser,
    })
  }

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
          ? 'bg-white shadow-lg translate-y-0'
          : 'bg-transparent -translate-y-full'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center" style={{ height: '11vh' }}>
          {/* Logo */}
          <div className="flex-shrink-0">
            <button onClick={() => navigate('/')} className="flex items-center">
              {!logoError ? (
                <img
                  src={museEumBlackLogo}
                  alt="MUSE:EUM"
                  className="h-8 w-auto"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="text-black text-xl font-bold">
                  MUSE:EUM
                </div>
              )}
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-12 ml-16">
            <NavLink to="/events">이벤트</NavLink>

            {/* 입장하기 메뉴 - 인증된 사용자와 비로그인 사용자 모두 표시 */}
            {!isManagerUser && (
              <>
                {isAuthenticated ? (
                  <NavLink to="/enter">입장하기</NavLink>
                ) : (
                  <div className="relative group">
                    <button className="text-black hover:text-gray-600 transition-colors font-medium cursor-pointer">
                      입장하기
                    </button>
                    {/* 비로그인 사용자를 위한 툴팁 */}
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-100 py-3 px-4 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                      <div className="text-sm text-gray-600 mb-3">
                        로그인이 필요한 서비스입니다
                      </div>
                      <button
                        onClick={() => navigate('/login')}
                        className="w-full bg-[#F56386] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#e55a7a] transition-colors duration-200"
                      >
                        로그인 하러 가기
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 매니저 전용 메뉴 */}
            {isAuthenticated && isManagerUser && (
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

            {/* 아카이브 메뉴 - 팬 사용자와 비로그인 사용자 모두 표시 */}
            {!isManagerUser && (
              <>
                {isAuthenticated && isFanUser ? (
                  <NavLink to="/archive">아카이브</NavLink>
                ) : !isAuthenticated ? (
                  <div className="relative group">
                    <button className="text-black hover:text-gray-600 transition-colors font-medium cursor-pointer">
                      아카이브
                    </button>
                    {/* 비로그인 사용자를 위한 툴팁 */}
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-100 py-3 px-4 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                      <div className="text-sm text-gray-600 mb-3">
                        로그인이 필요한 서비스입니다
                      </div>
                      <button
                        onClick={() => navigate('/login')}
                        className="w-full bg-[#F56386] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#e55a7a] transition-colors duration-200"
                      >
                        로그인 하러 가기
                      </button>
                    </div>
                  </div>
                ) : null}
              </>
            )}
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

              {/* 모바일 입장하기 메뉴 - 인증된 사용자와 비로그인 사용자 모두 표시 */}
              {!isManagerUser && (
                <>
                  {isAuthenticated ? (
                    <NavLink
                      to="/enter"
                      isMobile
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      입장하기
                    </NavLink>
                  ) : (
                    <div className="px-4 py-3">
                      <div className="text-sm text-gray-600 mb-2">
                        로그인이 필요한 서비스입니다
                      </div>
                      <button
                        onClick={() => {
                          navigate('/login')
                          setIsMobileMenuOpen(false)
                        }}
                        className="w-full bg-[#F56386] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#e55a7a] transition-colors duration-200"
                      >
                        로그인 하러 가기
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* 모바일 매니저 메뉴 */}
              {isAuthenticated && isManagerUser && (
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

              {/* 모바일 아카이브 메뉴 - 팬 사용자와 비로그인 사용자 모두 표시 */}
              {!isManagerUser && (
                <>
                  {isAuthenticated && isFanUser ? (
                    <NavLink
                      to="/archive"
                      isMobile
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      아카이브
                    </NavLink>
                  ) : !isAuthenticated ? (
                    <div className="px-4 py-3">
                      <div className="text-sm text-gray-600 mb-2">
                        로그인이 필요한 서비스입니다
                      </div>
                      <button
                        onClick={() => {
                          navigate('/login')
                          setIsMobileMenuOpen(false)
                        }}
                        className="w-full bg-[#F56386] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#e55a7a] transition-colors duration-200"
                      >
                        로그인 하러 가기
                      </button>
                    </div>
                  ) : null}
                </>
              )}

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

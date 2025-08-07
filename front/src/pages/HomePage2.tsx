import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'

const MouseFollowingHero = ({ isAuthenticated, user }) => {
  const heroRef = useRef(null)
  const animationRef = useRef(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const letterPositionsRef = useRef([])
  const [isHovering, setIsHovering] = useState(false)

  // MUSE:EUM 글자들
  const letters = ['M', 'U', 'S', 'E', ':', 'E', 'U', 'M']

  // 각 글자의 목표 위치 계산 (뱀 꼬리 효과)
  const calculateTargetPositions = useCallback((mouseX, mouseY) => {
    return letters.map((_, index) => {
      // 각 글자가 이전 글자의 위치를 따라가도록
      const trailDistance = 40 + index * 25 // 뒤로 갈수록 더 멀리
      const angle = Math.atan2(
        mouseY - (mouseY - trailDistance),
        mouseX - (mouseX - trailDistance),
      )

      return {
        x: mouseX - Math.cos(angle) * trailDistance,
        y: mouseY - Math.sin(angle) * trailDistance,
        delay: index * 40, // 순차적 지연
      }
    })
  }, [])

  // requestAnimationFrame을 사용한 부드러운 애니메이션 (뱀 꼬리 효과)
  const animate = useCallback(() => {
    if (!isHovering) return

    // 각 글자가 개별적으로 따라오도록
    letters.forEach((_, index) => {
      const letter = letterPositionsRef.current[index]
      if (!letter) return

      let targetX, targetY

      if (index === 0) {
        // 첫 번째 글자 M은 마우스를 바로 따라감
        targetX = mouseRef.current.x
        targetY = mouseRef.current.y
      } else {
        // 나머지 글자들은 이전 글자를 따라감
        const prevLetter = letterPositionsRef.current[index - 1]
        const distance = 50 // 글자 간 거리

        const dx =
          (letter.x || mouseRef.current.x) -
          (prevLetter.x || mouseRef.current.x)
        const dy =
          (letter.y || mouseRef.current.y) -
          (prevLetter.y || mouseRef.current.y)
        const currentDistance = Math.sqrt(dx * dx + dy * dy)

        if (currentDistance > distance) {
          const angle = Math.atan2(dy, dx)
          targetX = prevLetter.x + Math.cos(angle) * distance
          targetY = prevLetter.y + Math.sin(angle) * distance
        } else {
          targetX = letter.x || mouseRef.current.x
          targetY = letter.y || mouseRef.current.y
        }
      }

      // 각 글자마다 다른 속도로 이동 (뒤로 갈수록 약간 느리게)
      const lerpFactor = 0.2 - index * 0.01
      letter.x =
        (letter.x || targetX) + (targetX - (letter.x || targetX)) * lerpFactor
      letter.y =
        (letter.y || targetY) + (targetY - (letter.y || targetY)) * lerpFactor

      // DOM 업데이트
      const element = document.getElementById(`letter-${index}`)
      if (element) {
        element.style.transform = `translate3d(0, 0, 0) translate(-50%, -50%)`
        element.style.left = `${letter.x}px`
        element.style.top = `${letter.y}px`
      }
    })

    animationRef.current = requestAnimationFrame(animate)
  }, [isHovering])

  // 마우스 이동 핸들러 (throttled)
  const handleMouseMove = useCallback((e) => {
    const rect = heroRef.current?.getBoundingClientRect()
    if (!rect) return

    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }, [])

  useEffect(() => {
    const heroSection = heroRef.current
    if (!heroSection) return

    // 글자 위치 초기화
    letterPositionsRef.current = letters.map(() => ({ x: 0, y: 0 }))

    const handleMouseEnter = () => {
      setIsHovering(true)
    }

    const handleMouseLeave = () => {
      setIsHovering(false)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }

    heroSection.addEventListener('mousemove', handleMouseMove)
    heroSection.addEventListener('mouseenter', handleMouseEnter)
    heroSection.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      heroSection.removeEventListener('mousemove', handleMouseMove)
      heroSection.removeEventListener('mouseenter', handleMouseEnter)
      heroSection.removeEventListener('mouseleave', handleMouseLeave)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [handleMouseMove])

  // 애니메이션 시작/종료
  useEffect(() => {
    if (isHovering) {
      animate()
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isHovering, animate])

  return (
    <section
      ref={heroRef}
      className="snap-start relative overflow-hidden h-screen flex items-center cursor-none"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10"></div>

      {/* 마우스 따라다니는 글자들 - 최적화된 렌더링 */}
      {letters.map((letter, index) => (
        <span
          key={`letter-${index}`}
          id={`letter-${index}`}
          className="fixed text-4xl md:text-6xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent pointer-events-none"
          style={{
            opacity: isHovering ? 1 : 0,
            transition: isHovering
              ? 'opacity 0.2s ease-in'
              : 'opacity 0.3s ease-out',
            zIndex: 50 - index,
            willChange: 'transform', // GPU 가속 힌트
            transform: 'translate3d(0, 0, 0) translate(-50%, -50%)', // GPU 가속 강제
          }}
        >
          {letter}
        </span>
      ))}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center">
          {/* 기존 제목은 마우스 호버 시 숨김 */}
          <h1
            className={`text-5xl md:text-7xl font-bold text-gray-900 mb-6 animate-fade-in transition-opacity duration-300 ${isHovering ? 'opacity-20' : 'opacity-100'}`}
          >
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              MUSE:EUM
            </span>
          </h1>

          {/* 마우스 호버 안내 텍스트 */}
          {!isHovering && (
            <p className="text-sm text-gray-400 mb-4 animate-pulse">
              마우스를 움직여보세요 ✨
            </p>
          )}

          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            팬과 아티스트가 만나는 특별한 영상통화 플랫폼
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/signup"
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform"
                >
                  지금 시작하기
                </Link>
                <Link
                  to="/events"
                  className="border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-purple-600 hover:text-white transition-all duration-300"
                >
                  이벤트 둘러보기
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/events"
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform"
                >
                  이벤트 둘러보기
                </Link>
                {user?.role === 'MANAGER' ? (
                  <Link
                    to="/manager/chat"
                    className="border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-purple-600 hover:text-white transition-all duration-300"
                  >
                    1:1 채팅
                  </Link>
                ) : (
                  <Link
                    to="/enter"
                    className="border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-purple-600 hover:text-white transition-all duration-300"
                  >
                    입장하기
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default MouseFollowingHero

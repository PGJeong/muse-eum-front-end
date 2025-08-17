import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EventCard from '../components/events/EventCard'
import TicketVer2 from '../components/common/TicketVer2'
import NewMainSection from '../components/NewMainSection'
import { eventAPI } from '@/api/event'
import type { Event } from '@/types/event'
import { useAuthStore } from '@/store/useAuthStore'
import museEumWhiteLogo from '../assets/muse-eum-white.png'

// 날짜를 yyyy-mm-dd 형식으로 포맷하는 함수
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}





// Event 타입은 이제 @/types/event에서 import하므로 제거

// EventCardCarousel 컴포넌트
const EventCardCarousel: React.FC<{ events: Event[] }> = ({ events }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  // 자동 스크롤 애니메이션
  useEffect(() => {
    if (!containerRef.current || isPaused || isDragging || isHovered) return

    const container = containerRef.current
    const scrollSpeed = 1 // 스크롤 속도 (픽셀/프레임)
    let animationId: number

    const autoScroll = () => {
      if (container.scrollLeft >= container.scrollWidth - container.clientWidth) {
        // 끝에 도달하면 처음으로 돌아가기
        container.scrollLeft = 0
      } else {
        container.scrollLeft += scrollSpeed
      }
      animationId = requestAnimationFrame(autoScroll)
    }

    animationId = requestAnimationFrame(autoScroll)

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [isPaused, isDragging, isHovered])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return
    setIsDragging(true)
    setIsPaused(true)
    setStartX(e.pageX - containerRef.current.offsetLeft)
    setScrollLeft(containerRef.current.scrollLeft)
    containerRef.current.style.cursor = 'grabbing'
  }

  const handleMouseLeave = () => {
    setIsDragging(false)
    setIsPaused(false)
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grab'
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    setIsPaused(false)
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grab'
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return
    e.preventDefault()
    const x = e.pageX - containerRef.current.offsetLeft
    const walk = (x - startX) * 2 // 스크롤 속도 조절
    containerRef.current.scrollLeft = scrollLeft - walk
  }

  // 터치 이벤트 핸들러
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!containerRef.current) return
    setIsDragging(true)
    setIsPaused(true)
    setStartX(e.touches[0].pageX - containerRef.current.offsetLeft)
    setScrollLeft(containerRef.current.scrollLeft)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !containerRef.current) return
    const x = e.touches[0].pageX - containerRef.current.offsetLeft
    const walk = (x - startX) * 2
    containerRef.current.scrollLeft = scrollLeft - walk
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    setIsPaused(false)
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-x-auto overflow-y-hidden px-8 py-4 cursor-grab select-none"
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeave}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <style>{`
        div::-webkit-scrollbar {
          display: none;
        }
      `}</style>
             <div 
         className="flex gap-6 items-center h-full" 
         style={{ minWidth: 'max-content' }}
         onMouseEnter={() => setIsHovered(true)}
         onMouseLeave={() => setIsHovered(false)}
       >
         {/* 첫 번째 세트 */}
        {events.map((event) => (
          <div 
            key={event.id} 
            className="flex-shrink-0" 
            style={{ width: '320px', height: '320px' }}
            onMouseDown={(e) => e.preventDefault()} // 이미지 드래그 방지
          >
            <EventCard
              id={event.id.toString()}
              title={event.name}
              date={event.startAt}
              imageUrl={event.imageUrl || ''}
              status={event.status}
            />
          </div>
        ))}
         {/* 두 번째 세트 (무한 스크롤을 위해) */}
        {events.map((event) => (
          <div 
            key={`dup-${event.id}`} 
            className="flex-shrink-0" 
            style={{ width: '320px', height: '320px' }}
            onMouseDown={(e) => e.preventDefault()}
          >
            <EventCard
              id={event.id.toString()}
              title={event.name}
              date={event.startAt}
              imageUrl={event.imageUrl || ''}
              status={event.status}
            />
          </div>
        ))}
         {/* 세 번째 세트 (더 부드러운 무한 스크롤을 위해) */}
         {events.map((event) => (
           <div 
             key={`dup2-${event.id}`} 
            className="flex-shrink-0" 
            style={{ width: '320px', height: '320px' }}
            onMouseDown={(e) => e.preventDefault()}
          >
            <EventCard
              id={event.id.toString()}
              title={event.name}
              date={event.startAt}
              imageUrl={event.imageUrl || ''}
              status={event.status}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCTAVisible, setIsCTAVisible] = useState(false)
  const [showArchiveMessage, setShowArchiveMessage] = useState(false)
  const [showTitle, setShowTitle] = useState(false)
  const [showContent, setShowContent] = useState(false)
  const ctaSectionRef = useRef<HTMLElement>(null)

  // API 호출 함수
  const fetchEvents = async () => {
    try {
      setLoading(true)
      setError(null)

      // API 호출 - eventAPI 사용
      const response = await eventAPI.getEvents()
      
      // 응답 데이터 처리
      if (response.isSuccess && response.result?.content) {
        setEvents(response.result.content)
      } else {
        setError('이벤트 데이터를 불러올 수 없습니다.')
      }
    } catch (err) {
      console.error('이벤트 데이터를 가져오는 중 오류 발생:', err)
      setError('이벤트 데이터를 불러올 수 없습니다.')
    } finally {
      setLoading(false)
    }
  }

  // 컴포넌트 마운트 시 API 호출
  useEffect(() => {
    fetchEvents()
  }, [])

  // CTA 섹션 가시성 감지
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsCTAVisible(true)
        }
      },
      {
        threshold: 0.3 // 30% 이상 보일 때 트리거
      }
    )

    if (ctaSectionRef.current) {
      observer.observe(ctaSectionRef.current)
    }

    return () => {
      if (ctaSectionRef.current) {
        observer.unobserve(ctaSectionRef.current)
      }
    }
  }, [])


  const handleNavigation = (path: string) => {
    // 비로그인 상태에서 /enter 접근 시 로그인 페이지로 리다이렉트
    if (path === '/enter' && !isAuthenticated) {
      navigate('/login')
      return
    }
    navigate(path)
  }

  const handleTicketClick = () => {
    // 티켓 클릭 시 항상 페이드인
    setShowArchiveMessage(true)
    setTimeout(() => setShowTitle(true), 100)
    setTimeout(() => setShowContent(true), 600)
  }

  const handleOverlayClick = () => {
    // 오버레이 클릭 시 동시에 페이드아웃
    setShowContent(false)
    setShowTitle(false)
    setTimeout(() => setShowArchiveMessage(false), 500)
  }

  return (
    <div className="relative">
      {/* Content */}
      <div
        className="relative z-10 snap-y snap-mandatory h-screen overflow-y-scroll bg-gradient-to-br from-purple-50/20 via-pink-50/20 to-blue-50/20"
        style={{ scrollBehavior: 'smooth' }}
      >
        {/* New Main Section */}
        <section className="snap-start relative overflow-hidden h-screen">
          <NewMainSection />
        </section>

                 {/* Photobook Section */}
         <section className="snap-start h-screen bg-gradient-to-br from-[#eaf6ff] to-[#7aacff] font-['Fira_Sans',sans-serif] relative overflow-hidden">
           {/* 아카이브 메시지 오버레이 */}
           {showArchiveMessage && (
             <div 
               className={`absolute inset-0 bg-black transition-opacity duration-500 flex items-center justify-center z-50 cursor-pointer ${
                 showArchiveMessage ? 'bg-opacity-50' : 'bg-opacity-0'
               }`}
               onClick={handleOverlayClick}
             >
               <div className="text-center text-white">
                 <h3 className={`text-4xl font-bold mb-4 transition-all duration-500 ${
                   showTitle ? 'opacity-100' : 'opacity-0'
                 }`}>
                   특별한 순간이 담긴 아카이브
                 </h3>
                 <p className={`text-xl leading-relaxed transition-all duration-500 ${
                   showContent ? 'opacity-100' : 'opacity-0'
                 }`}>
                   아티스트와의 소중한 추억을 나만의 아카이브에 간직하세요
                 </p>
               </div>
             </div>
           )}
           <div className="flex flex-wrap w-full overflow-hidden max-w-[1300px] mx-auto h-full">
             {/* Strip 1 */}
             <div className="w-full md:w-1/2 lg:w-1/4 justify-center bg-transparent border-r-2 border-[#F56386] relative overflow-hidden">
               <div className="min-h-screen animate-move-it hover:animate-pause">
                 {events.slice(0, 4).map((event) => (
                   <div key={event.id} className="relative text-center pb-12 group">
                     <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                       <TicketVer2
                         photobookId={event.id.toString()}
                         eventTitle={event.name}
                         eventDate={formatDate(event.startAt)}
                         eventTime=""
                         imageUrl={event.imageUrl || undefined}
                         onClick={handleTicketClick}
                         className="w-full"
                       />
                </div>
              </div>
                 ))}
                </div>
              </div>

             {/* Strip 2 */}
             <div className="w-full md:w-1/2 lg:w-1/4 justify-center bg-transparent border-r-2 border-[#F56386] relative overflow-hidden">
               <div className="min-h-screen animate-move-it-2 hover:animate-pause">
                 {events.slice(4, 8).map((event) => (
                   <div key={event.id} className="relative text-center pb-12 group">
                     <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                       <TicketVer2
                         photobookId={event.id.toString()}
                         eventTitle={event.name}
                         eventDate={formatDate(event.startAt)}
                         eventTime=""
                         imageUrl={event.imageUrl || undefined}
                         onClick={handleTicketClick}
                         className="w-full"
                       />
              </div>
            </div>
                 ))}
                </div>
              </div>

             {/* Strip 3 */}
             <div className="w-full md:w-1/2 lg:w-1/4 justify-center bg-transparent border-r-2 border-[#F56386] relative overflow-hidden">
               <div className="min-h-screen animate-move-it-3 hover:animate-pause">
                 {events.slice(8, 12).map((event) => (
                   <div key={event.id} className="relative text-center pb-12 group">
                     <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                       <TicketVer2
                         photobookId={event.id.toString()}
                         eventTitle={event.name}
                         eventDate={formatDate(event.startAt)}
                         eventTime=""
                         imageUrl={event.imageUrl || undefined}
                         onClick={handleTicketClick}
                         className="w-full"
                       />
                </div>
              </div>
                 ))}
            </div>
          </div>

             {/* Strip 4 */}
             <div className="w-full md:w-1/2 lg:w-1/4 justify-center bg-transparent border-r-2 border-[#F56386] relative overflow-hidden">
               <div className="min-h-screen animate-move-it-4 hover:animate-pause">
                 {events.slice(12, 16).map((event) => (
                   <div key={event.id} className="relative text-center pb-12 group">
                     <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                       <TicketVer2
                         photobookId={event.id.toString()}
                         eventTitle={event.name}
                         eventDate={formatDate(event.startAt)}
                         eventTime=""
                         imageUrl={event.imageUrl || undefined}
                         onClick={handleTicketClick}
                         className="w-full"
                          />
                        </div>
                        </div>
                 ))}
              </div>
            </div>
          </div>
        </section>

        {/* Recent Events Section with Circular Gallery */}
          <section className="snap-start h-screen bg-gradient-to-b from-[#fffad0] to-[#ffe3ec] relative overflow-hidden pt-20">
          {/* Header - Absolute positioned to not interfere with gallery */}
          <div className="absolute top-32 left-0 right-0 z-20 text-center">
             <h2 className="text-4xl font-bold text-[#F56386] mb-4 drop-shadow-lg">
               아티스트와 특별한 추억을 만들어 보세요
            </h2>
            <p className="text-lg text-[#F56386] max-w-2xl mx-auto drop-shadow-sm">
              이벤트를 좌우로 드래그 할 수 있어요
            </p>
          </div>

          {/* Gallery container - Respects header and button space */}
          <div className="absolute top-48 bottom-32 left-0 right-0 w-full flex items-center">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-full">
                <p className="text-gray-700 mb-4">{error}</p>
                <button
                  onClick={fetchEvents}
                  className="text-purple-600 hover:text-purple-700 font-medium bg-white/80 px-4 py-2 rounded-lg backdrop-blur-sm"
                >
                  다시 시도
                </button>
              </div>
            ) : events.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full">
                <p className="text-gray-700 mb-4">등록된 이벤트가 없습니다.</p>
                <button
                  onClick={() => handleNavigation('/events')}
                  className="text-purple-600 hover:text-purple-700 font-medium bg-white/80 px-4 py-2 rounded-lg backdrop-blur-sm"
                >
                  이벤트 페이지로 이동
                </button>
              </div>
            ) : (
               <EventCardCarousel events={events} />
            )}
          </div>

          {/* Bottom button - Absolute positioned */}
          <div className="absolute bottom-8 left-0 right-0 z-20 text-center">
            <button
              onClick={() => handleNavigation('/events')}
              className="inline-flex items-center bg-[#F56386] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-[#d35977] hover:text-white hover:border-2 hover:border-[#d35977] transition-all duration-300 shadow-lg hover:shadow-xl transform backdrop-blur-sm"
            >
              더 많은 이벤트 보러가기
              <svg
                className="ml-2 w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </button>
          </div>
        </section>

        {/* CTA Section - Only show when not authenticated */}
        {!isAuthenticated && (
          <section ref={ctaSectionRef} className="snap-start h-screen flex items-center pt-nav animated-gradient">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
            <h2 className="text-4xl font-bold text-white mb-6 drop-shadow-lg">
              지금 바로 시작하세요
            </h2>
                           <div className={`mb-8 ${isCTAVisible ? 'animate-fade-in' : 'opacity-0'}`} style={{ transitionDelay: '0.3s' }}>
                <img 
                  src={museEumWhiteLogo} 
                  alt="MUSE:EUM" 
                  className="h-[64px] mx-auto drop-shadow-md"
                />
              </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => handleNavigation('/login')}
                    className="bg-[#F56386] border-2 border-[#F56386] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-[#d35977] hover:border-2 hover:border-[#d35977] hover:text-white transition-all duration-300 shadow-lg hover:shadow-xl transform backdrop-blur-sm"
                  >
                    로그인
                  </button>
            </div>
          </div>
        </section>
        )}


      </div>
    </div>
  )
}

export default HomePage
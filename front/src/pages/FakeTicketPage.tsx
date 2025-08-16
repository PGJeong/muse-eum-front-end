import React, { useState, useEffect } from 'react'
import { eventAPI } from '../api/event'
import type { Event } from '../types/event'
import TicketVer2 from '../components/common/TicketVer2'

// 날짜를 yyyy-mm-dd 형식으로 포맷하는 함수
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const FakeTicketPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showOverlay, setShowOverlay] = useState(false)
  const [titleIndex, setTitleIndex] = useState(0)
  const [contentIndex, setContentIndex] = useState(0)

  // 실제 이벤트 데이터 가져오기
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true)
        const response = await eventAPI.getEvents()
        console.log('이벤트 API 응답:', response)
        
        if (response.isSuccess && response.result?.content) {
          setEvents(response.result.content)
        } else {
          setError('이벤트 데이터를 불러올 수 없습니다.')
        }
      } catch (err) {
        console.error('이벤트 로딩 에러:', err)
        setError('이벤트 데이터를 불러올 수 없습니다.')
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  // 스크롤 이벤트 감지
  useEffect(() => {
    const handleScroll = () => {
      // 한 화면 정도 스크롤 (약 800px) 후에 오버레이 표시
      if (window.scrollY > 800) {
        setShowOverlay(true)
      } else {
        setShowOverlay(false)
        // 오버레이가 사라질 때 인덱스 초기화
        setTitleIndex(0)
        setContentIndex(0)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // 타이핑 애니메이션
  useEffect(() => {
    if (!showOverlay) return

    const title = "특별한 순간을 담을 아카이브"

    // 제목 타이핑
    if (titleIndex < title.length) {
      const timer = setTimeout(() => {
        setTitleIndex(prev => prev + 1)
      }, 100)
      return () => clearTimeout(timer)
    }

    // 제목 완료 후 내용 페이드인
    if (titleIndex === title.length && contentIndex === 0) {
      const timer = setTimeout(() => {
        setContentIndex(1)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [showOverlay, titleIndex, contentIndex])

  // 로딩 중이거나 에러가 있으면 표시
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#eaf6ff] to-[#7aacff] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                     <p className="text-white">이벤트를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#eaf6ff] to-[#7aacff] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-200 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-white text-gray-700 px-4 py-2 rounded hover:bg-gray-100"
          >
            다시 시도
          </button>
        </div>
      </div>
    )
  }

  // 최소 16개의 이벤트가 필요하므로 부족하면 반복
  const extendedEvents = events.length < 16 
    ? [...events, ...events, ...events, ...events].slice(0, 16)
    : events.slice(0, 16)

  // 4개의 스트립으로 이벤트 분할
  const strip1 = extendedEvents.slice(0, 4)
  const strip2 = extendedEvents.slice(4, 8)
  const strip3 = extendedEvents.slice(8, 12)
  const strip4 = extendedEvents.slice(12, 16)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eaf6ff] to-[#7aacff] font-['Fira_Sans',sans-serif] pr-8 relative">
      {/* 스크롤 오버레이 */}
      <div className={`fixed inset-0 bg-black bg-opacity-50 z-20 flex items-center justify-center transition-opacity duration-1000 ease-in-out ${showOverlay ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="text-center text-white">
          <h1 className="text-4xl font-bold mb-6">
            {"특별한 순간이 담긴 아카이브".slice(0, titleIndex)}
            {titleIndex < "특별한 순간이 담긴 아카이브".length && (
              <span className="animate-pulse">|</span>
            )}
          </h1>
          <p className={`text-xl transition-opacity duration-1000 ease-in-out ${contentIndex === 1 ? 'opacity-100' : 'opacity-0'}`}>
            아티스트와의 소중한 추억을 나만의 아카이브에 영원히 간직하세요
          </p>
        </div>
      </div>
      
      <div className="flex flex-wrap w-full overflow-hidden max-w-[1300px] mx-auto">
                                                                       {/* Strip 1 */}
           <div className="w-full md:w-1/2 lg:w-1/4 justify-center bg-transparent border-r-2 border-[#F56386] relative overflow-hidden">
            <div className="min-h-screen animate-move-it hover:animate-pause">
                           {strip1.map((event) => (
                 <div key={event.id} className="relative text-center pb-12 group">
                   <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                     <TicketVer2
                       photobookId={event.id.toString()}
                       eventTitle={event.name}
                       eventDate={formatDate(event.startAt)}
                       eventTime=""
                       imageUrl={event.imageUrl || undefined}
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
                           {strip2.map((event) => (
                 <div key={event.id} className="relative text-center pb-12 group">
                   <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                     <TicketVer2
                       photobookId={event.id.toString()}
                       eventTitle={event.name}
                       eventDate={formatDate(event.startAt)}
                       eventTime=""
                       imageUrl={event.imageUrl || undefined}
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
                           {strip3.map((event) => (
                 <div key={event.id} className="relative text-center pb-12 group">
                   <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                     <TicketVer2
                       photobookId={event.id.toString()}
                       eventTitle={event.name}
                       eventDate={formatDate(event.startAt)}
                       eventTime=""
                       imageUrl={event.imageUrl || undefined}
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
                           {strip4.map((event) => (
                 <div key={event.id} className="relative text-center pb-12 group">
                   <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                     <TicketVer2
                       photobookId={event.id.toString()}
                       eventTitle={event.name}
                       eventDate={formatDate(event.startAt)}
                       eventTime=""
                       imageUrl={event.imageUrl || undefined}
                       className="w-full"
                     />
                   </div>
                 </div>
               ))}
            </div>
          </div>
      </div>
    </div>
  )
}

export default FakeTicketPage

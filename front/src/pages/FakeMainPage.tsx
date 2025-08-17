import React, { useState, useEffect } from 'react'
import { eventAPI } from '../api/event'
import type { Event } from '../types/event'

const FakeMainPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 실제 이벤트 데이터 가져오기
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true)
        const response = await eventAPI.getEvents()
        console.log('이벤트 API 응답:', response)
        
        if (response.isSuccess && response.result) {
          // response.result가 배열인지 확인
          const eventList = Array.isArray(response.result) 
            ? response.result 
            : response.result.content || []
          
          setEvents(eventList)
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
         <div className="min-h-screen bg-gradient-to-br from-[#eaf6ff] to-[#7aacff] font-['Fira_Sans',sans-serif] pr-8">
      <div className="flex flex-wrap w-full overflow-hidden max-w-[1300px] mx-auto">
                                                                                                                                               {/* Strip 1 */}
               <div className="w-full md:w-1/2 lg:w-1/4 justify-end bg-transparent border-r-2 border-gray-300 relative overflow-hidden">
                 <div className="min-h-screen animate-move-it hover:animate-pause">
                   {strip1.map((event) => (
                     <div key={event.id} className="relative text-right pb-12 group">
                       <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                         <img 
                           src={event.imageUrl || 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/567707/gg-kyoto.jpeg'} 
                           alt={event.name}
                           className="w-full"
                         />
                       </div>
                       <div className="uppercase text-[22px] tracking-[2px] text-transparent [-webkit-text-stroke-width:1px] [-webkit-text-stroke-color:white] -mt-6 transition-all duration-400 ease-in-out delay-400 relative w-full group-hover:text-white">
                         {event.name}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>

                                                                                                                                               {/* Strip 2 */}
               <div className="w-full md:w-1/2 lg:w-1/4 justify-end bg-transparent border-r-2 border-gray-300 relative overflow-hidden">
                 <div className="min-h-screen animate-move-it-2 hover:animate-pause">
                   {strip2.map((event) => (
                     <div key={event.id} className="relative text-right pb-12 group">
                       <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                         <img 
                           src={event.imageUrl || 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/567707/gg-austria.jpeg'} 
                           alt={event.name}
                           className="w-full"
                         />
                       </div>
                       <div className="uppercase text-[22px] tracking-[2px] text-transparent [-webkit-text-stroke-width:1px] [-webkit-text-stroke-color:white] -mt-6 transition-all duration-400 ease-in-out delay-400 relative w-full group-hover:text-white">
                         {event.name}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>

                                                                                                                                               {/* Strip 3 */}
               <div className="w-full md:w-1/2 lg:w-1/4 justify-end bg-transparent border-r-2 border-gray-300 relative overflow-hidden">
                 <div className="min-h-screen animate-move-it-3 hover:animate-pause">
                   {strip3.map((event) => (
                     <div key={event.id} className="relative text-right pb-12 group">
                       <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                         <img 
                           src={event.imageUrl || 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/567707/gg-peru.jpeg'} 
                           alt={event.name}
                           className="w-full"
                         />
                       </div>
                       <div className="uppercase text-[22px] tracking-[2px] text-transparent [-webkit-text-stroke-width:1px] [-webkit-text-stroke-color:white] -mt-6 transition-all duration-400 ease-in-out delay-400 relative w-full group-hover:text-white">
                         {event.name}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>

                                                                                                                                               {/* Strip 4 */}
               <div className="w-full md:w-1/2 lg:w-1/4 justify-end bg-transparent border-r-2 border-gray-300 relative overflow-hidden">
                 <div className="min-h-screen animate-move-it-4 hover:animate-pause">
                   {strip4.map((event) => (
                     <div key={event.id} className="relative text-right pb-12 group">
                       <div className="w-[90%] translate-x-[30%] transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] delay-200 group-hover:translate-x-0">
                         <img 
                           src={event.imageUrl || 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/567707/gg-rio.jpeg'} 
                           alt={event.name}
                           className="w-full"
                         />
                       </div>
                       <div className="uppercase text-[22px] tracking-[2px] text-transparent [-webkit-text-stroke-width:1px] [-webkit-text-stroke-color:white] -mt-6 transition-all duration-400 ease-in-out delay-400 relative w-full group-hover:text-white">
                         {event.name}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
      </div>
    </div>
  )
}

export default FakeMainPage

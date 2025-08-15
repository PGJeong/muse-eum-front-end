import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { archiveAPI } from '../api/archive'
import { useAuthStore } from '../store/useAuthStore'
import { TicketVer2 } from '../components/common'
import type { Photobook, PhotobookSearchParams, PaginatedPhotobookListItem } from '../types/photobook'

const ArchivePage: React.FC = () => {
  const [photobooks, setPhotobooks] = useState<Photobook[]>([])
  const [filteredPhotobooks, setFilteredPhotobooks] = useState<Photobook[]>([])
  const [searchParams, setSearchParams] = useState<PhotobookSearchParams>({
    eventName: ''
  })
  const [error, setError] = useState<string | null>(null)
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest')
  const [isSorting, setIsSorting] = useState(false)
  const [isProcessingClick, setIsProcessingClick] = useState(false)
  


  // 인증 상태 가져오기
  const { isAuthenticated, checkTokenStorage } = useAuthStore()
  const navigate = useNavigate()
  const latestRequestIdRef = useRef(0)

  // 포토북 페이지네이션 목록 가져오기 (모든 정렬에 사용)
  const fetchPhotobooks = async (sort: 'latest' | 'oldest') => {
    try {
      const requestId = ++latestRequestIdRef.current
      setIsSorting(true)
      setError(null)
      
      // 토큰 상태 확인
      const hasToken = checkTokenStorage()
      const accessToken = localStorage.getItem('accessToken')
      
      console.log('아카이브 API 호출 전 토큰 상태:')
      console.log('- 인증 상태:', isAuthenticated)
      console.log('- 토큰 존재 여부:', hasToken)
      console.log('- 액세스 토큰:', accessToken ? '존재' : '없음')
      
      if (!hasToken || !accessToken) {
        setError('인증 토큰이 없습니다. 다시 로그인해주세요.')
        setIsSorting(false)
        return
      }
      
      // 모든 정렬에 대해 getPaginatedPhotobooks API 사용
      const response = await archiveAPI.getPaginatedPhotobooks(undefined, sort)
      
      console.log('아카이브 API 응답:')
      console.log('- 응답 데이터:', response)
      console.log('- 정렬 방식:', sort)
      
      if (response.isSuccess) {
        // 다른 요청이 더 나중에 시작되었으면 이 응답은 무시
        if (requestId !== latestRequestIdRef.current) {
          return
        }
        // 백엔드 응답을 프론트엔드 형식으로 변환
        const convertedPhotobooks: Photobook[] = response.result.content.map((item: PaginatedPhotobookListItem) => ({
          id: item.photobookId.toString(),
          title: item.eventName,
          artist: '', // 백엔드에서 제공하지 않는 정보
          coverImage: item.imageUrl ?? '/vite.svg', // 이미지가 없을 경우 기본 이미지 사용
          releaseDate: item.startAt, // 백엔드에서 제공되는 이벤트 시작일 사용
          eventName: item.eventName,
          description: `${item.eventName}에 대한 설명입니다.`,
          members: [], // 백엔드에서 제공하지 않는 정보
          smileDetectionCompleted: false // 백엔드에서 제공하지 않는 정보
        }))

        // 안전성을 위해 프론트에서도 시작일 기준으로 재정렬
        const sortedPhotobooks = [...convertedPhotobooks].sort((a, b) => {
          const aTime = new Date(a.releaseDate).getTime()
          const bTime = new Date(b.releaseDate).getTime()
          return sort === 'latest' ? bTime - aTime : aTime - bTime
        })
        
        setPhotobooks(sortedPhotobooks)
        setFilteredPhotobooks(sortedPhotobooks)
      } else {
        setError('아카이브를 불러오는데 실패했습니다.')
      }
    } catch (err) {
      console.error('아카이브 로딩 에러:', err)
      setError('아카이브를 불러오는데 실패했습니다.')
    } finally {
      setIsSorting(false)
    }
  }

  // 초기 로딩
  useEffect(() => {
    fetchPhotobooks('latest')
  }, [isAuthenticated, checkTokenStorage])

  // 정렬 핸들러
  const handleSortChange = async (newSort: 'latest' | 'oldest') => {
    setSortOrder(newSort)
    await fetchPhotobooks(newSort)
  }

  // 포토북 클릭 핸들러 - 포토북 상세 페이지로 이동
  const handlePhotobookClick = async (photobookId: string) => {
    if (isProcessingClick) return

    try {
      setIsProcessingClick(true)
      // 포토북 상세 페이지로 이동
      navigate(`/archive/${photobookId}`)
    } catch (err) {
      console.error('포토북 클릭 처리 중 에러:', err)
      navigate(`/archive/${photobookId}`)
    } finally {
      setIsProcessingClick(false)
    }
  }



  // 검색 필터링
  useEffect(() => {
    const filtered = photobooks.filter(photobook => {
      const eventMatch = !searchParams.eventName || 
        photobook.eventName.toLowerCase().includes(searchParams.eventName.toLowerCase())
      
      return eventMatch
    })
    
    setFilteredPhotobooks(filtered)
  }, [photobooks, searchParams])

  const handleSearchChange = (value: string) => {
    setSearchParams({ eventName: value })
  }

  const handleSearch = () => {
    // 검색 로직은 이미 useEffect에서 처리됨
  }


  if (isSorting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFAEC9] via-[#F9F2C9] to-[#CCE9FF] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">아카이브를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFAEC9] via-[#F9F2C9] to-[#CCE9FF] flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">오류가 발생했습니다</h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-300"
          >
            다시 시도
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFAEC9] via-[#F9F2C9] to-[#CCE9FF] pt-nav">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 헤더 섹션 */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 text-left">아카이브</h1>
          <p className="text-lg text-gray-600 mb-4 text-left">
            <span className="font-semibold text-purple-600">{filteredPhotobooks.length}</span>개의 아카이브
          </p>
        </div>

        {/* 검색 및 정렬 섹션 */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
          {/* 정렬 드롭다운 */}
          <div className="w-40">
            <div className="relative">
              <button
                type="button"
                onClick={() => handleSortChange(sortOrder === 'latest' ? 'oldest' : 'latest')}
                disabled={isSorting}
                className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#562F54] focus:border-[#562F54] transition-all flex items-center justify-between ${
                  isSorting
                    ? 'bg-gray-100 text-gray-500 cursor-not-allowed opacity-60'
                    : 'bg-white text-gray-900 hover:border-gray-400'
                }`}
              >
                <span className="text-sm font-medium">
                  {sortOrder === 'latest' ? '최신순' : '오래된 순'}
                </span>
                <svg
                  className="w-4 h-4 transition-transform"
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
            </div>
            {isSorting && (
              <div className="mt-2 text-sm text-[#562F54] flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#562F54] mr-2"></div>
                정렬 중...
              </div>
            )}
          </div>

          {/* 검색창 */}
          <div className="w-full sm:w-80">
            <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }}>
              <div className="relative">
                <input
                  type="text"
                  id="eventName"
                  value={searchParams.eventName}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="어떤 추억을 찾으시나요?"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#562F54] focus:border-[#562F54] transition-all bg-white text-gray-900 hover:border-gray-400"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1 rounded-md transition-colors bg-[#562F54] text-white hover:bg-[#462444] active:bg-[#361934]"
                >
                  검색
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* 포토북 티켓 그리드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-0">
          {filteredPhotobooks.map((photobook) => {
            // 날짜 형식을 yyyy-mm-dd로 변환
            const formattedDate = new Date(photobook.releaseDate).toISOString().split('T')[0]
            // 시간을 hh:mm 형식으로 변환 (기본값 14:00)
            const eventTime = "14:00"
            
            return (
              <div key={photobook.id} className="relative" style={{ zIndex: 1 }}>
                <TicketVer2
                  photobookId={photobook.id}
                  eventTitle={photobook.eventName}
                  eventDate={formattedDate}
                  eventTime={eventTime}
                  imageUrl={photobook.coverImage}
                  onClick={() => handlePhotobookClick(photobook.id)}
                />
                {isProcessingClick && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* 검색 결과가 없을 때 */}
        {filteredPhotobooks.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">검색 결과가 없습니다</h3>
            <p className="text-gray-500">다른 이벤트 이름을 시도해보세요.</p>
          </div>
        )}
      </div>


    </div>
  )
}

export default ArchivePage 
import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import { TicketVer2 } from '../components/common'
import type { Photobook, PhotobookSearchParams } from '../types/photobook'

// 드롭다운 컴포넌트 분리
const SortDropdown: React.FC<{
  sortOrder: 'latest' | 'oldest'
  onSortChange: (sort: 'latest' | 'oldest') => void
  isSorting: boolean
}> = React.memo(({ sortOrder, onSortChange, isSorting }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      const dropdownElement = document.querySelector('[data-dropdown="sort"]')
      if (dropdownElement && !dropdownElement.contains(target)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="w-40" data-dropdown="sort">
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            if (!isSorting) {
              setIsDropdownOpen(!isDropdownOpen)
            }
          }}
          disabled={isSorting}
          className={`w-full h-[42px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F56386] focus:border-[#F56386] transition-all flex items-center justify-between ${
            isSorting
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed opacity-60'
              : 'bg-white text-gray-900 hover:border-gray-400'
          }`}
        >
          <span className="text-sm font-medium">
            {sortOrder === 'latest' ? '최신 순' : '오래된 순'}
          </span>
          <svg
            className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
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
        {isDropdownOpen && !isSorting && (
          <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50">
            <button
              type="button"
              onClick={() => {
                onSortChange('latest')
                setIsDropdownOpen(false)
              }}
              className={`w-full px-4 py-2 text-left text-sm hover:bg-[#feedf2] transition-colors first:rounded-t-lg last:rounded-b-lg ${
                sortOrder === 'latest'
                  ? 'bg-[#feedf2] text-[#F56386] font-medium'
                  : 'text-gray-700 hover:text-[#F56386]'
              }`}
            >
              최신 순
            </button>
            <button
              type="button"
              onClick={() => {
                onSortChange('oldest')
                setIsDropdownOpen(false)
              }}
              className={`w-full px-4 py-2 text-left text-sm hover:bg-[#feedf2] transition-colors first:rounded-t-lg last:rounded-b-lg ${
                sortOrder === 'oldest'
                  ? 'bg-[#feedf2] text-[#F56386] font-medium'
                  : 'text-gray-700 hover:text-[#F56386]'
              }`}
            >
              오래된 순
            </button>
          </div>
        )}
      </div>
    </div>
  )
})

SortDropdown.displayName = 'SortDropdown'

// 포토북 아이템 컴포넌트 분리
  const PhotobookItem: React.FC<{
    photobook: Photobook
    onPhotobookClick: (photobookId: string, releaseDate: string) => void
    isProcessingClick: boolean
  }> = React.memo(({ photobook, onPhotobookClick, isProcessingClick }) => {
  // 날짜 형식을 yyyy-mm-dd로 변환
  const formattedDate = new Date(photobook.releaseDate).toISOString().split('T')[0]
  // 시간을 hh:mm 형식으로 변환 (기본값 14:00)
  const eventTime = "14:00"
  
  return (
    <div className="relative" style={{ zIndex: 1 }}>
             <TicketVer2
         photobookId={photobook.id}
         eventTitle={photobook.eventName}
         eventDate={formattedDate}
         eventTime={eventTime}
         imageUrl={photobook.coverImage}
         onClick={() => onPhotobookClick(photobook.id, photobook.releaseDate)}
       />
      {isProcessingClick && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      )}
    </div>
  )
})

PhotobookItem.displayName = 'PhotobookItem'

const ArchivePage: React.FC = () => {
  const [filteredPhotobooks, setFilteredPhotobooks] = useState<Photobook[]>([])
  const [searchParams, setSearchParams] = useState<PhotobookSearchParams>({
    eventName: ''
  })
  const [error, setError] = useState<string | null>(null)
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest')
  const [isSorting, setIsSorting] = useState(false)
  const [isProcessingClick, setIsProcessingClick] = useState(false)
  const [isInitialLoading, setIsInitialLoading] = useState(true) // 초기 로딩 상태 추가
  const [showFutureEventPopup, setShowFutureEventPopup] = useState(false) // 미래 이벤트 팝업 상태
  
  // 페이지네이션 상태 추가
  const [currentPage, setCurrentPage] = useState(1) // 1부터 시작 (API 기본값과 맞춤)
  const [hasMore, setHasMore] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [totalElements, setTotalElements] = useState(0) // 전체 아카이브 개수
  const pageSize = 8
  


  // 인증 상태 가져오기
  const { isAuthenticated, checkTokenStorage } = useAuthStore()
  const navigate = useNavigate()
  const latestRequestIdRef = useRef(0)

  // 총 아카이브 개수 가져오기
  const fetchTotalCount = async () => {
    try {
      const hasToken = checkTokenStorage()
      const accessToken = localStorage.getItem('accessToken')
      
      if (!hasToken || !accessToken) {
        return
      }
      
      const response = await fetch('/api/v1/photobooks', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('총 아카이브 개수 API 응답:', data)
      
      if (data.isSuccess) {
        setTotalElements(data.result.totalCount || 0)
      }
    } catch (err) {
      console.error('총 아카이브 개수 로딩 에러:', err)
    }
  }

  // 포토북 페이지네이션 목록 가져오기 (모든 정렬에 사용)
  const fetchPhotobooks = async (sort: 'latest' | 'oldest', page: number = 1, append: boolean = false) => {
    try {
      const requestId = ++latestRequestIdRef.current
      
      // 더보기만 별도 로딩 상태 설정
      if (page > 1) {
        setIsLoadingMore(true)
      }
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
        setIsLoadingMore(false)
        return
      }
      
      // 새로운 API 엔드포인트 사용
      const params: Record<string, string> = {
        keyword: searchParams.eventName || '',
        sortBy: sort, // 'latest' 또는 'oldest'
        pageSize: pageSize.toString(),
        pageNo: page.toString()
      }
      
      console.log('아카이브 API 호출 파라미터:', params)
      
      // 직접 API 호출
      const response = await fetch('/api/v1/photobooks/page?' + new URLSearchParams(params), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('아카이브 API 응답:', data)
      
      if (data.isSuccess) {
        // 다른 요청이 더 나중에 시작되었으면 이 응답은 무시
        if (requestId !== latestRequestIdRef.current) {
          return
        }
        
        // 백엔드 응답을 프론트엔드 형식으로 변환
        const convertedPhotobooks: Photobook[] = data.result.content.map((item: any) => ({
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

        if (append) {
          // 더보기: 기존 데이터에 추가 (중복 제거)
          setFilteredPhotobooks(prev => {
            const existingIds = new Set(prev.map(p => p.id))
            const newPhotobooks = convertedPhotobooks.filter(p => !existingIds.has(p.id))
            // 기존 데이터를 그대로 유지하면서 새 데이터만 추가
            return [...prev, ...newPhotobooks]
          })
        } else {
          // 새로고침: 기존 데이터 교체
          setFilteredPhotobooks(convertedPhotobooks)
        }
        
                 // 더 많은 데이터가 있는지 확인
         setHasMore(data.result.content.length === pageSize)
         setCurrentPage(page)
         
         // 초기 로딩 완료 (데이터 설정 후)
         if (isInitialLoading) {
           setIsInitialLoading(false)
         }
      } else {
        setError('아카이브를 불러오는데 실패했습니다.')
         // 에러 발생 시에도 초기 로딩 완료
         if (isInitialLoading) {
           setIsInitialLoading(false)
         }
      }
    } catch (err) {
      console.error('아카이브 로딩 에러:', err)
      setError('아카이브를 불러오는데 실패했습니다.')
       // 에러 발생 시에도 초기 로딩 완료
       if (isInitialLoading) {
         setIsInitialLoading(false)
       }
    } finally {
       setIsLoadingMore(false)
    }
  }

  // 초기 로딩
  useEffect(() => {
    const initializePage = async () => {
      setCurrentPage(1)
      setHasMore(true)
      setTotalElements(0)
      setIsInitialLoading(true) // 초기 로딩 시작
      
      try {
        // 병렬로 실행하여 동시에 완료되도록 함
        await Promise.all([
          fetchTotalCount(),
          fetchPhotobooks('latest', 1, false)
        ])
      } catch (error) {
        console.error('초기 로딩 중 에러:', error)
      }
    }
    
    initializePage()
  }, [isAuthenticated, checkTokenStorage])

  // 정렬 핸들러
  const handleSortChange = useCallback(async (newSort: 'latest' | 'oldest') => {
    setSortOrder(newSort)
    setCurrentPage(1)
    setHasMore(true)
    setTotalElements(0)
    setIsSorting(true)
    
    try {
      // 병렬로 실행하여 동시에 완료되도록 함
      await Promise.all([
        fetchTotalCount(),
        fetchPhotobooks(newSort, 1, false)
      ])
    } catch (error) {
      console.error('정렬 중 에러:', error)
    } finally {
      setIsSorting(false)
    }
  }, [])

  // 포토북 클릭 핸들러 - 미래/과거 이벤트 구분
  const handlePhotobookClick = useCallback(async (photobookId: string, releaseDate: string) => {
    if (isProcessingClick) return

    try {
      setIsProcessingClick(true)
      
      // 현재 시간과 이벤트 날짜 비교
      const now = new Date()
      const eventDate = new Date(releaseDate)
      
      if (eventDate > now) {
        // 미래 이벤트: 팝업 표시
        setShowFutureEventPopup(true)
      } else {
        // 과거 이벤트: 상세 페이지로 이동
        navigate(`/archive/${photobookId}`)
      }
    } catch (err) {
      console.error('포토북 클릭 처리 중 에러:', err)
      // 에러 발생 시에도 상세 페이지로 이동
      navigate(`/archive/${photobookId}`)
    } finally {
      setIsProcessingClick(false)
    }
  }, [isProcessingClick, navigate])



  // 검색 핸들러
  const handleSearchChange = (value: string) => {
    setSearchParams({ eventName: value })
  }

  const handleSearch = async () => {
    setCurrentPage(1)
    setHasMore(true)
    setTotalElements(0)
    setIsSorting(true)
    
    try {
      // 병렬로 실행하여 동시에 완료되도록 함
      await Promise.all([
        fetchTotalCount(),
        fetchPhotobooks(sortOrder, 1, false)
      ])
    } catch (error) {
      console.error('검색 중 에러:', error)
    } finally {
      setIsSorting(false)
    }
  }

  // 더보기 핸들러
  const handleLoadMore = async () => {
    if (!hasMore || isLoadingMore) return
    console.log('더보기 클릭 - 현재 페이지:', currentPage, '다음 페이지:', currentPage + 1)
    await fetchPhotobooks(sortOrder, currentPage + 1, true)
  }




  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fcff] to-[#dce8fe] flex items-center justify-center">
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
            className="bg-[#F56386] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#e54b6b] transition-all duration-300"
          >
            다시 시도
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fcff] to-[#dce8fe] pt-nav">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 헤더 섹션 */}
        <div className="mb-8">
           <h1 className="text-3xl font-bold text-gray-900 mb-4 text-left">아카이브</h1>
         </div>

         {/* 검색 및 정렬 섹션 */}
         <div className="mb-8 flex flex-col sm:flex-row gap-4 sm:items-center">
           {/* 총 개수 */}
           <div className="text-lg text-gray-600">
             {isInitialLoading || isSorting ? (
               <span className="text-gray-400">로딩 중...</span>
             ) : (
               <>
                 총{' '}
                 <span className="font-semibold text-[#F56386]">{totalElements}</span>
                 개의 아카이브
               </>
             )}
        </div>

           {/* 간격 */}
           <div className="flex-1"></div>
           
           {/* 정렬 드롭다운 */}
          <SortDropdown
            sortOrder={sortOrder}
            onSortChange={handleSortChange}
            isSorting={isSorting}
          />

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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F56386] focus:border-[#F56386] transition-all bg-white text-gray-900 hover:border-gray-400"
              />
              <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1 rounded-md transition-colors bg-[#F56386] text-white hover:bg-[#e54b6b] active:bg-[#d13a5a]"
              >
                검색
              </button>
            </div>
            </form>
          </div>
        </div>

                 {/* 포토북 티켓 그리드 */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-0">
           {isInitialLoading || isSorting ? (
             // 로딩 스피너
             <div className="col-span-full flex items-center justify-center py-12">
               <div className="text-center">
                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F56386] mx-auto mb-4"></div>
                 <p className="text-gray-600">
                   {isInitialLoading ? '아카이브를 불러오는 중...' : '정렬 중...'}
                 </p>
          </div>
            </div>
           ) : (
             filteredPhotobooks.map((photobook) => (
              <PhotobookItem
                key={`photobook-${photobook.id}`}
                photobook={photobook}
                onPhotobookClick={handlePhotobookClick}
                isProcessingClick={isProcessingClick}
              />
            ))
          )}
        </div>

        {/* 더보기 버튼 */}
        {hasMore && filteredPhotobooks.length > 0 && (
          <div className="text-center mt-8">
            <button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
                                 className={`inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                     isLoadingMore
                       ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                       : 'bg-[#F56386] text-white hover:bg-[#e54b6b] hover:scale-105 transform'
                   }`}
            >
              {isLoadingMore ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  로딩 중...
                </>
              ) : (
                <>
                  더보기
                  <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </>
              )}
            </button>
                  </div>
                )}

        {/* 검색 결과가 없을 때 */}
        {filteredPhotobooks.length === 0 && !isSorting && !isInitialLoading && !isSorting && (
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

      {/* 미래 이벤트 팝업 */}
      {showFutureEventPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-md mx-4 shadow-2xl">
            <div className="text-center">
              <div className="text-[#F56386] mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">아직 준비 중이에요!</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                아티스트와 만난 후에 아카이브가 생성돼요.<br />
                곧 다가올 영상통화 이벤트를 기다려 주세요!
              </p>
              <button
                onClick={() => setShowFutureEventPopup(false)}
                className="w-full px-6 py-3 bg-[#F56386] text-white rounded-lg font-medium hover:bg-[#e54b6b] transition-all duration-300"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ArchivePage 
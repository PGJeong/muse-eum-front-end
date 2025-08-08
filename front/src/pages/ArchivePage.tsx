import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { archiveAPI } from '../api/archive'
import { useAuthStore } from '../store/useAuthStore'
import type { Photobook, PhotobookSearchParams, PaginatedPhotobookListItem } from '../types/photobook'
import { getMockSmileStatus } from '../mocks/photobookMockData'

const ArchivePage: React.FC = () => {
  const [photobooks, setPhotobooks] = useState<Photobook[]>([])
  const [filteredPhotobooks, setFilteredPhotobooks] = useState<Photobook[]>([])
  const [searchParams, setSearchParams] = useState<PhotobookSearchParams>({
    eventName: ''
  })
  const [error, setError] = useState<string | null>(null)
  const [sortOrder, setSortOrder] = useState<'default' | 'latest' | 'oldest'>('default')
  const [isSorting, setIsSorting] = useState(false)
  const [isProcessingClick, setIsProcessingClick] = useState(false)
  
  // 인증 상태 가져오기
  const { isAuthenticated, checkTokenStorage } = useAuthStore()
  const navigate = useNavigate()

  // 포토북 페이지네이션 목록 가져오기 (모든 정렬에 사용)
  const fetchPhotobooks = async (sort: 'default' | 'latest' | 'oldest') => {
    try {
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
      const response = await archiveAPI.getPaginatedPhotobooks(undefined, sort === 'default' ? 'latest' : sort)
      
      console.log('아카이브 API 응답:')
      console.log('- 응답 데이터:', response)
      console.log('- 정렬 방식:', sort)
      
      if (response.isSuccess) {
        // 백엔드 응답을 프론트엔드 형식으로 변환
        const convertedPhotobooks: Photobook[] = response.result.content.map((item: PaginatedPhotobookListItem) => ({
          id: item.photobookId.toString(),
          title: item.eventName,
          artist: '아티스트', // 백엔드에서 제공하지 않는 정보
          coverImage: item.imageUrl, // 새로운 imageUrl 필드 사용
          releaseDate: '2024-01-01', // 백엔드에서 제공하지 않는 정보
          eventName: item.eventName,
          description: `${item.eventName}에 대한 설명입니다.`,
          members: [], // 백엔드에서 제공하지 않는 정보
          smileDetectionCompleted: false // 백엔드에서 제공하지 않는 정보
        }))
        
        setPhotobooks(convertedPhotobooks)
        setFilteredPhotobooks(convertedPhotobooks)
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
    fetchPhotobooks('default')
  }, [isAuthenticated, checkTokenStorage])

  // 정렬 핸들러
  const handleSortChange = async (newSort: 'default' | 'latest' | 'oldest') => {
    setSortOrder(newSort)
    await fetchPhotobooks(newSort)
  }

  // 포토북 클릭 핸들러
  const handlePhotobookClick = async (photobookId: string, event: React.MouseEvent) => {
    event.preventDefault()
    
    if (isProcessingClick) return
    
    try {
      setIsProcessingClick(true)
      
      // 웃음탐지 상태 확인
      let smileStatusResponse
      
      if (import.meta.env.DEV) {
        try {
          // 개발 환경에서 실제 API 시도
          smileStatusResponse = await archiveAPI.getSmileStatus(photobookId)
          console.log('웃음탐지 상태 (실제 API):', smileStatusResponse)
        } catch (err) {
          console.log('백엔드 연결 실패, 목업 데이터 사용:', err)
          // 목업 데이터 사용
          smileStatusResponse = getMockSmileStatus(photobookId)
          console.log('웃음탐지 상태 (목업):', smileStatusResponse)
        }
      } else {
        // 프로덕션 환경에서는 실제 API만 사용
        smileStatusResponse = await archiveAPI.getSmileStatus(photobookId)
      }
      
      if (smileStatusResponse.isSuccess) {
        const isSmileCompleted = smileStatusResponse.result
        
        if (isSmileCompleted) {
          // 웃음탐지가 완료된 경우 - 포토북 상세 페이지로 이동
          console.log('웃음탐지 완료 - 포토북 상세 페이지로 이동')
          navigate(`/archive/${photobookId}`)
        } else {
          // 웃음탐지가 완료되지 않은 경우 - 웃음탐지 후보 페이지로 이동
          console.log('웃음탐지 미완료 - 웃음탐지 후보 페이지로 이동')
          navigate(`/archive/${photobookId}/smile-candidates`)
        }
      } else {
        console.error('웃음탐지 상태 조회 실패:', smileStatusResponse.message)
        // 에러가 발생해도 포토북 상세 페이지로 이동 (기본 동작)
        navigate(`/archive/${photobookId}`)
      }
    } catch (err) {
      console.error('포토북 클릭 처리 중 에러:', err)
      // 에러가 발생해도 포토북 상세 페이지로 이동 (기본 동작)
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

  const handleReset = () => {
    setSearchParams({ eventName: '' })
  }

  if (isSorting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">아카이브를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 섹션 */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">아카이브</h1>
          <p className="text-lg text-gray-600 mb-4">
            <span className="font-semibold text-purple-600">{filteredPhotobooks.length}</span>개의 아카이브
          </p>
        </div>

        {/* 검색 및 정렬 섹션 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">이벤트 검색</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                id="eventName"
                value={searchParams.eventName}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="어떤 추억을 찾으시나요?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            <div className="flex items-end space-x-2">
              <button
                onClick={handleSearch}
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                검색
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200"
              >
                초기화
              </button>
            </div>
          </div>
          
          {/* 정렬 버튼 */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-3">정렬</h3>
            <div className="flex gap-2">
              <button
                onClick={() => handleSortChange('default')}
                disabled={isSorting}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  sortOrder === 'default'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                } ${isSorting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                기본순
              </button>
              <button
                onClick={() => handleSortChange('latest')}
                disabled={isSorting}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  sortOrder === 'latest'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                } ${isSorting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                최신순
              </button>
              <button
                onClick={() => handleSortChange('oldest')}
                disabled={isSorting}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  sortOrder === 'oldest'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                } ${isSorting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                오래된 순
              </button>
            </div>
            {isSorting && (
              <div className="mt-2 text-sm text-purple-600 flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600 mr-2"></div>
                정렬 중...
              </div>
            )}
          </div>
        </div>

        {/* 포토북 그리드 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPhotobooks.map((photobook) => (
            <div
              key={photobook.id}
              onClick={(e) => handlePhotobookClick(photobook.id, e)}
              className="group bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer"
            >
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src={photobook.coverImage}
                  alt={photobook.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
                  {photobook.title}
                </h3>
                <p className="text-gray-600 text-sm mb-2">{photobook.artist}</p>
                <p className="text-purple-600 text-xs font-medium mb-1">{photobook.eventName}</p>
                <p className="text-gray-500 text-xs">{photobook.releaseDate}</p>
              </div>
              {isProcessingClick && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                </div>
              )}
            </div>
          ))}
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
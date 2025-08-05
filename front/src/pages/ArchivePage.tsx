import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { eventAPI } from '../api/event'
import { useAuthStore } from '../store/useAuthStore'
import type { Photobook, PhotobookSearchParams, PhotobookListItem } from '../types/photobook'

const ArchivePage: React.FC = () => {
  const [photobooks, setPhotobooks] = useState<Photobook[]>([])
  const [filteredPhotobooks, setFilteredPhotobooks] = useState<Photobook[]>([])
  const [searchParams, setSearchParams] = useState<PhotobookSearchParams>({
    eventName: ''
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // 인증 상태 가져오기
  const { isAuthenticated, token, checkTokenStorage } = useAuthStore()

  // 실제 API 호출로 아카이브 목록 가져오기
  useEffect(() => {
    const fetchArchives = async () => {
      try {
        setIsLoading(true)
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
          setIsLoading(false)
          return
        }
        
        const response = await eventAPI.getMyArchives()
        
        console.log('아카이브 API 응답:')
        console.log('- 응답 상태:', response.isSuccess)
        console.log('- 응답 데이터:', response)
        
        if (response.isSuccess) {
          // 백엔드 응답을 프론트엔드 형식으로 변환
          const convertedPhotobooks: Photobook[] = response.result.photobookList.map((item: PhotobookListItem) => ({
            id: item.photobookId.toString(),
            title: item.eventName,
            artist: '아티스트', // 백엔드에서 제공하지 않는 정보
            coverImage: `https://via.placeholder.com/300x400/6366f1/ffffff?text=${encodeURIComponent(item.eventName)}`,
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
        setIsLoading(false)
      }
    }

    fetchArchives()
  }, [isAuthenticated, checkTokenStorage])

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

  if (isLoading) {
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

        {/* 검색 섹션 */}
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
        </div>

        {/* 포토북 그리드 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPhotobooks.map((photobook) => (
            <Link
              key={photobook.id}
              to={`/archive/${photobook.id}`}
              className="group bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:scale-105"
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
            </Link>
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
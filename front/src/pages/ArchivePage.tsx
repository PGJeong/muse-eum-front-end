import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { Photobook, PhotobookSearchParams } from '../types/photobook'

const ArchivePage: React.FC = () => {
  const [photobooks, setPhotobooks] = useState<Photobook[]>([])
  const [filteredPhotobooks, setFilteredPhotobooks] = useState<Photobook[]>([])
  const [searchParams, setSearchParams] = useState<PhotobookSearchParams>({
    eventName: ''
  })
  const [isLoading, setIsLoading] = useState(true)

  // 임시 데이터 (백엔드 연동 전)
  useEffect(() => {
    // 실제로는 API 호출로 대체될 예정
    const mockPhotobooks: Photobook[] = [
      {
        id: '1',
        title: 'NewJeans 1st EP "New Jeans"',
        artist: 'NewJeans',
        coverImage: 'https://via.placeholder.com/300x400/6366f1/ffffff?text=NewJeans',
        releaseDate: '2022-08-01',
        eventName: 'NewJeans 데뷔 쇼케이스'
      },
      {
        id: '2',
        title: 'NewJeans 2nd EP "Get Up"',
        artist: 'NewJeans',
        coverImage: 'https://via.placeholder.com/300x400/ec4899/ffffff?text=Get+Up',
        releaseDate: '2023-07-21',
        eventName: 'NewJeans 컴백 쇼케이스'
      },
      {
        id: '3',
        title: 'NewJeans 3rd EP "Get Up"',
        artist: 'NewJeans',
        coverImage: 'https://via.placeholder.com/300x400/8b5cf6/ffffff?text=Get+Up+3',
        releaseDate: '2024-01-19',
        eventName: 'NewJeans 월드투어'
      },
      {
        id: '4',
        title: 'IVE 1st EP "I\'ve IVE"',
        artist: 'IVE',
        coverImage: 'https://via.placeholder.com/300x400/f59e0b/ffffff?text=IVE',
        releaseDate: '2023-04-10',
        eventName: 'IVE 컴백 쇼케이스'
      },
      {
        id: '5',
        title: 'IVE 2nd EP "I\'ve MINE"',
        artist: 'IVE',
        coverImage: 'https://via.placeholder.com/300x400/10b981/ffffff?text=MINE',
        releaseDate: '2023-10-13',
        eventName: 'IVE 월드투어'
      },
      {
        id: '6',
        title: 'LE SSERAFIM 1st EP "FEARLESS"',
        artist: 'LE SSERAFIM',
        coverImage: 'https://via.placeholder.com/300x400/ef4444/ffffff?text=FEARLESS',
        releaseDate: '2022-05-02',
        eventName: 'LE SSERAFIM 데뷔 쇼케이스'
      },
      {
        id: '7',
        title: 'LE SSERAFIM 2nd EP "ANTIFRAGILE"',
        artist: 'LE SSERAFIM',
        coverImage: 'https://via.placeholder.com/300x400/06b6d4/ffffff?text=ANTIFRAGILE',
        releaseDate: '2022-10-17',
        eventName: 'LE SSERAFIM 컴백 쇼케이스'
      },
      {
        id: '8',
        title: 'LE SSERAFIM 3rd EP "UNFORGIVEN"',
        artist: 'LE SSERAFIM',
        coverImage: 'https://via.placeholder.com/300x400/a855f7/ffffff?text=UNFORGIVEN',
        releaseDate: '2023-05-01',
        eventName: 'LE SSERAFIM 월드투어'
      }
    ]

    setPhotobooks(mockPhotobooks)
    setFilteredPhotobooks(mockPhotobooks)
    setIsLoading(false)
  }, [])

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
          <p className="mt-4 text-gray-600">포토북을 불러오는 중...</p>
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
            총 <span className="font-semibold text-purple-600">{filteredPhotobooks.length}</span>권의 포토북
          </p>
        </div>

        {/* 검색 섹션 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">이벤트 검색</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="eventName" className="block text-sm font-medium text-gray-700 mb-2">
                이벤트 이름
              </label>
              <input
                type="text"
                id="eventName"
                value={searchParams.eventName}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="이벤트 이름을 입력하세요"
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
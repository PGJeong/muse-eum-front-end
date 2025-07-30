import React from 'react'
import { useParams, Link } from 'react-router-dom'

const PhotobookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            to="/archive"
            className="inline-flex items-center text-purple-600 hover:text-purple-700 transition-colors duration-200"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            아카이브로 돌아가기
          </Link>
        </div>
        
        <div className="text-center py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">포토북 상세 페이지</h1>
          <p className="text-gray-600">포토북 ID: {id}</p>
          <p className="text-gray-500 mt-2">상세 페이지 구현 예정</p>
        </div>
      </div>
    </div>
  )
}

export default PhotobookDetailPage 
import React from 'react'
import { useAuthStore } from '@/store/useAuthStore'

const ManagerEventsPage: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore()

  // 권한이 없는 경우
  if (!isAuthenticated || user?.role !== 'MANAGER') {
    return (
      <div className="min-h-screen bg-gray-50 pt-nav flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">접근 권한 없음</h2>
          <p className="text-gray-600">매니저 권한이 필요합니다.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 pt-nav">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* 헤더 */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">나의 이벤트</h1>
            <p className="text-gray-600 mt-1">매니저가 관리하는 이벤트를 확인할 수 있습니다.</p>
          </div>

          {/* 컨텐츠 */}
          <div className="p-6">
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">구현 예정</h3>
              <p className="text-gray-500">나의 이벤트 기능은 추후 구현될 예정입니다.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ManagerEventsPage 
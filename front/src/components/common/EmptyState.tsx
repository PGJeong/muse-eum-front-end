// src/components/common/EmptyState.tsx

import React from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { isManager } from '@/utils/role'
import type { EmptyStateConfig } from '@/types/common'

interface EmptyStateProps {
  config: EmptyStateConfig
  onClearSearch?: () => void
  searchQuery?: string
}

const EmptyState: React.FC<EmptyStateProps> = ({
  config,
  onClearSearch,
  searchQuery,
}) => {
  const { user, isAuthenticated } = useAuthStore()
  
  // 매니저 역할인지 확인
  const canCreateEvent = isAuthenticated && user && isManager(user)

  const getIcon = () => {
    switch (config.type) {
      case 'no-search-results':
        return (
          <svg
            className="w-16 h-16 mx-auto text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        )
      case 'no-events':
        return (
          <svg
            className="w-16 h-16 mx-auto text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m6-10v10m-4-4h.01"
            />
          </svg>
        )
      default:
        return (
          <svg
            className="w-16 h-16 mx-auto text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        )
    }
  }

  return (
    <div className="text-center py-12">
      <div className="mb-4">{getIcon()}</div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">
        {config.title}
      </h3>
      <p className="text-gray-600 mb-4">{config.description}</p>

      {/* 검색어 초기화 버튼 */}
      {config.type === 'no-search-results' && searchQuery && onClearSearch && (
        <button
          onClick={onClearSearch}
          className="mb-4 text-blue-500 hover:text-blue-600 underline"
        >
          검색어 초기화
        </button>
      )}

      {/* 액션 버튼 - 매니저만 이벤트 생성 버튼 표시 */}
      {config.actionButton && canCreateEvent && (
        <button
          onClick={config.actionButton.action}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors inline-flex items-center"
        >
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          {config.actionButton.text}
        </button>
      )}
    </div>
  )
}

export default EmptyState

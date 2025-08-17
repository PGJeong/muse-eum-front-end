// src/components/events/list/EventListHeader.tsx

import React from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { isManager } from '@/utils/role'

interface EventListHeaderProps {
  title: string
  showCreateButton?: boolean
  createButtonText?: string
  createButtonPath?: string
}

const EventListHeader: React.FC<EventListHeaderProps> = ({
  title,
  showCreateButton = true,
  createButtonText = '생성',
  createButtonPath = '/events/create',
}) => {
  const { user, isAuthenticated } = useAuthStore()
  
  // 매니저 역할인지 확인
  const canCreateEvent = isAuthenticated && user && isManager(user)
  
  // showCreateButton이 true이고 매니저 역할인 경우에만 버튼 표시
  const shouldShowCreateButton = showCreateButton && canCreateEvent

  return (
    <div className="flex justify-between items-center mb-8">
      <h1 className="text-3xl font-bold">{title}</h1>
      {shouldShowCreateButton && (
        <Link
          to={createButtonPath}
          className="px-4 py-2 bg-[#562F54] text-white rounded-lg hover:bg-[#462444] active:bg-[#361934] transition-colors flex items-center text-sm"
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
          {createButtonText}
        </Link>
      )}
    </div>
  )
}

export default EventListHeader

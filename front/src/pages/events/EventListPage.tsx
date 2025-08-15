// src/pages/events/EventListPage.tsx

import React from 'react'
import { useNavigate } from 'react-router-dom'
import EventList from '@/components/events/list/EventList'
import { eventAPI } from '@/api/event'
import type { EventListConfig } from '@/types/common'

const EventListPage: React.FC = () => {
  const navigate = useNavigate()

  const config: EventListConfig = {
    title: '모든 이벤트',
    showCreateButton: true,
    createButtonText: '생성',
    createButtonPath: '/events/create',
    emptyStateConfig: {
      type: 'no-events',
      title: '등록된 이벤트가 없습니다',
      description: '첫 번째 이벤트를 만들어보세요!',
      actionButton: {
        text: '이벤트 생성하기',
        action: () => navigate('/events/create'),
      },
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 pt-nav">
      <EventList apiCall={() => eventAPI.getEvents()} config={config} />
    </div>
  )
}

export default EventListPage

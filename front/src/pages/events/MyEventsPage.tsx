// src/pages/events/MyEventsPage.tsx

import React from 'react'
import { useNavigate } from 'react-router-dom'
import EventList from '@/components/events/list/EventList'
import { eventAPI } from '@/api/event'
import type { EventListConfig } from '@/types/common'

const MyEventsPage: React.FC = () => {
  const navigate = useNavigate()

  const config: EventListConfig = {
    title: '내가 참여하는 이벤트',
    showCreateButton: false,
    emptyStateConfig: {
      type: 'no-events',
      title: '참여한 이벤트가 없습니다',
      description: '관심있는 이벤트에 참여해보세요!',
      actionButton: {
        text: '이벤트 둘러보기',
        action: () => navigate('/events'),
      },
    },
  }

  return (
    <EventList
      apiCall={() => eventAPI.getMyEvents()}
      config={config}
      requireAuth={true}
    />
  )
}

export default MyEventsPage

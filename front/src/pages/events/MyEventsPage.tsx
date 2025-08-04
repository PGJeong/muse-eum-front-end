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

  // TODO: 실제로는 내가 참여한 이벤트를 가져오는 API 호출
  // 예: eventAPI.getMyParticipatedEvents() 또는 eventAPI.getEventsByUser()
  const apiCall = () => {
    // 임시로 전체 이벤트를 가져오되, 실제로는 사용자별 이벤트 API를 사용해야 함
    return eventAPI.getEvents()
  }

  return <EventList apiCall={apiCall} config={config} />
}

export default MyEventsPage

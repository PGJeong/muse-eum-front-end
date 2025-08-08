// src/hooks/events/useEventFilters.ts

import { useState, useEffect, useCallback } from 'react'
import type { Event } from '@/types/event'
import type { EventFilterTab } from '@/types/common'

interface UseEventFiltersProps {
  events: Event[]
}

interface UseEventFiltersReturn {
  filteredEvents: Event[]
  activeTab: EventFilterTab
  searchQuery: string
  setActiveTab: (tab: EventFilterTab) => void
  setSearchQuery: (query: string) => void
  handleSearch: (query: string) => void
}

export const useEventFilters = ({
  events,
}: UseEventFiltersProps): UseEventFiltersReturn => {
  const [activeTab, setActiveTab] = useState<EventFilterTab>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([])

  // 필터링 로직
  const filterEvents = useCallback(() => {
    let filtered = events

    // 상태별 필터링
    if (activeTab === 'ONGOING') {
      filtered = filtered.filter((event) => event.status === 'ONGOING')
    } else if (activeTab === 'UPCOMING') {
      filtered = filtered.filter((event) => event.status === 'WAITING')
    } else if (activeTab === 'COMPLETED') {
      filtered = filtered.filter((event) => event.status === 'ENDED')
    }
    // ALL인 경우 필터링하지 않음

    // 검색어 필터링
    if (searchQuery.trim()) {
      filtered = filtered.filter((event) =>
        event.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    setFilteredEvents(filtered)
  }, [events, activeTab, searchQuery])

  // 필터링 실행
  useEffect(() => {
    filterEvents()
  }, [filterEvents])

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
  }, [])

  return {
    filteredEvents,
    activeTab,
    searchQuery,
    setActiveTab,
    setSearchQuery,
    handleSearch,
  }
}

// src/hooks/events/useEventFilters.ts

import { useState, useEffect, useCallback } from 'react'
import type { Event } from '@/types/event'
import type { EventFilterTab, SortOption } from '@/types/common'

interface UseEventFiltersProps {
  events: Event[]
}

interface UseEventFiltersReturn {
  filteredEvents: Event[]
  activeTab: EventFilterTab
  searchQuery: string
  sortBy: SortOption
  setActiveTab: (tab: EventFilterTab) => void
  setSearchQuery: (query: string) => void
  handleSearch: (query: string) => void
  handleSortChange: (sort: SortOption) => void
}

export const useEventFilters = ({
  events,
}: UseEventFiltersProps): UseEventFiltersReturn => {
  const [activeTab, setActiveTab] = useState<EventFilterTab>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('latest')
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

    // 정렬
    filtered = [...filtered].sort((a, b) => {
      const dateA = new Date(a.startAt).getTime()
      const dateB = new Date(b.startAt).getTime()
      return sortBy === 'latest' ? dateB - dateA : dateA - dateB
    })

    setFilteredEvents(filtered)
  }, [events, activeTab, searchQuery, sortBy])

  // 필터링 실행
  useEffect(() => {
    filterEvents()
  }, [filterEvents])

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
  }, [])

  const handleSortChange = useCallback((sort: SortOption) => {
    setSortBy(sort)
  }, [])

  return {
    filteredEvents,
    activeTab,
    searchQuery,
    sortBy,
    setActiveTab,
    setSearchQuery,
    handleSearch,
    handleSortChange,
  }
}

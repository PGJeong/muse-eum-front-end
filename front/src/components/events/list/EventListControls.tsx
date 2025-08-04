// src/components/events/list/EventListControls.tsx

import React from 'react'
import EventFilterTabs from './EventFilterTabs'
import SearchBar from '@/components/common/SearchBar'
import type { EventFilterTab, TabConfig } from '@/types/common'

interface EventListControlsProps {
  activeTab: EventFilterTab
  onTabChange: (tab: EventFilterTab) => void
  onSearch: (query: string) => void
  disabled?: boolean
  tabs?: TabConfig[]
}

const EventListControls: React.FC<EventListControlsProps> = ({
  activeTab,
  onTabChange,
  onSearch,
  disabled = false,
  tabs,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-8 gap-4">
      {/* 탭 네비게이션 */}
      <EventFilterTabs
        activeTab={activeTab}
        onTabChange={onTabChange}
        disabled={disabled}
        tabs={tabs}
      />

      {/* 검색바 */}
      <div className="flex justify-center lg:justify-end w-full lg:w-auto">
        <div className="w-full max-w-md lg:max-w-lg xl:max-w-xl">
          <SearchBar onSearch={onSearch} disabled={disabled} />
        </div>
      </div>
    </div>
  )
}

export default EventListControls

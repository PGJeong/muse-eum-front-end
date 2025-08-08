import React from 'react'
import EventFilterTabs from './EventFilterTabs'
import SearchBar from '@/components/common/SearchBar'
import SortDropdown from '@/components/common/SortDropdown'
import type { EventFilterTab, TabConfig, SortOption } from '@/types/common'
import { SORT_OPTIONS } from '@/types/common'

interface EventListControlsProps {
  activeTab: EventFilterTab
  onTabChange: (tab: EventFilterTab) => void
  onSearch: (query: string) => void
  sortBy: SortOption
  onSortChange: (sort: SortOption) => void
  disabled?: boolean
  tabs?: TabConfig[]
}

const EventListControls: React.FC<EventListControlsProps> = ({
  activeTab,
  onTabChange,
  onSearch,
  sortBy,
  onSortChange,
  disabled = false,
  tabs,
}) => {
  return (
    <div className="flex flex-col gap-4 mb-8">
      {/* 첫 번째 줄: 탭 네비게이션 */}
      <div className="flex justify-center lg:justify-start">
        <EventFilterTabs
          activeTab={activeTab}
          onTabChange={onTabChange}
          disabled={disabled}
          tabs={tabs}
        />
      </div>

      {/* 두 번째 줄: 정렬 드롭다운 + 검색바 */}
      <div className="flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center">
        {/* 정렬 드롭다운 */}
        <div className="flex justify-center sm:justify-start">
          <div className="w-40">
            <SortDropdown
              value={sortBy}
              options={SORT_OPTIONS}
              onChange={onSortChange}
              disabled={disabled}
            />
          </div>
        </div>

        {/* 검색바 */}
        <div className="flex justify-center sm:justify-end w-full sm:w-auto">
          <div className="w-full max-w-md sm:max-w-lg xl:max-w-xl">
            <SearchBar
              onSearch={onSearch}
              disabled={disabled}
              placeholder="이벤트 검색..."
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default EventListControls

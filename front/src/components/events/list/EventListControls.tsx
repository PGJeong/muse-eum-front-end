import React, { useState, useRef, useEffect } from 'react'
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

const defaultTabs: TabConfig[] = [
  { key: 'ALL', value: 'ALL', label: '전체' },
  { key: 'ONGOING', value: 'ONGOING', label: '진행 중' },
  { key: 'UPCOMING', value: 'UPCOMING', label: '예정' },
  { key: 'COMPLETED', value: 'COMPLETED', label: '완료' },
]

// 필터 드롭다운 컴포넌트 (SortDropdown과 동일한 스타일)
const FilterDropdown: React.FC<{
  value: EventFilterTab
  tabs: TabConfig[]
  onChange: (value: EventFilterTab) => void
  disabled?: boolean
}> = ({ value, tabs, onChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selectedTab = tabs.find((tab) => tab.key === value)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleToggle = () => {
    if (disabled) return
    setIsOpen(!isOpen)
  }

  const handleSelect = (tab: TabConfig) => {
    if (disabled) return
    onChange(tab.key)
    setIsOpen(false)
  }

  return (
    <div className="relative w-40" ref={dropdownRef}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`w-full h-[42px] px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F56386] focus:border-[#F56386] transition-all flex items-center justify-between ${
          disabled
            ? 'bg-gray-100 text-gray-500 cursor-not-allowed opacity-60'
            : 'bg-white text-gray-900 hover:border-gray-400'
        }`}
      >
        <span className="text-sm font-medium">
          {selectedTab?.label || '필터 선택'}
        </span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && !disabled && (
        <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleSelect(tab)}
              className={`w-full px-4 py-2 text-left text-sm hover:bg-[#feedf2] hover:text-[#F56386] transition-colors first:rounded-t-lg last:rounded-b-lg ${
                tab.key === value
                  ? 'bg-[#feedf2] text-[#F56386] font-medium'
                  : 'text-gray-700'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && ` (${tab.count})`}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const EventListControls: React.FC<EventListControlsProps> = ({
  activeTab,
  onTabChange,
  onSearch,
  sortBy,
  onSortChange,
  disabled = false,
  tabs = defaultTabs,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-8 sm:items-center sm:justify-between">
      {/* 왼쪽: 전체 필터 드롭다운 */}
      <div className="flex-shrink-0">
        <FilterDropdown
          value={activeTab}
          tabs={tabs}
          onChange={onTabChange}
          disabled={disabled}
        />
      </div>

      {/* 오른쪽: 정렬 드롭다운 + 검색바 */}
      <div className="flex gap-4 items-center">
        {/* 정렬 드롭다운 */}
        <div className="flex-shrink-0 w-40">
          <SortDropdown
            value={sortBy}
            options={SORT_OPTIONS}
            onChange={onSortChange}
            disabled={disabled}
          />
        </div>

        {/* 검색바 */}
        <div className="w-80">
          <SearchBar
            onSearch={onSearch}
            disabled={disabled}
            placeholder="어떤 아티스트를 만나러 갈까요?"
          />
        </div>
      </div>
    </div>
  )
}

export default EventListControls

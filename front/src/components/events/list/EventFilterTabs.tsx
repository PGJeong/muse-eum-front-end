// src/components/events/list/EventFilterTabs.tsx

import React from 'react'
import type { EventFilterTab, TabConfig } from '@/types/common'

interface EventFilterTabsProps {
  activeTab: EventFilterTab
  onTabChange: (tab: EventFilterTab) => void
  disabled?: boolean
  tabs?: TabConfig[]
}

const defaultTabs: TabConfig[] = [
  { key: 'ALL', value: 'ALL', label: '전체' },
  { key: 'ONGOING', value: 'ONGOING', label: 'ONGOING' },
  { key: 'UPCOMING', value: 'UPCOMING', label: '예정' },
  { key: 'COMPLETED', value: 'COMPLETED', label: '완료' },
]

const EventFilterTabs: React.FC<EventFilterTabsProps> = ({
  activeTab,
  onTabChange,
  disabled = false,
  tabs = defaultTabs,
}) => {
  return (
    <div className="flex justify-center lg:justify-start">
      <div className="flex space-x-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === tab.key
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => onTabChange(tab.key)}
            disabled={disabled}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1 text-xs">({tab.count})</span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default EventFilterTabs

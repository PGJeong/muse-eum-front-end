// src/types/common.ts

export interface EmptyStateConfig {
  type: 'no-events' | 'no-search-results' | 'no-filtered-results'
  title: string
  description: string
  actionButton?: {
    text: string
    action: () => void
  }
}

export interface EventListConfig {
  title: string
  showCreateButton: boolean
  createButtonText?: string
  createButtonPath?: string
  emptyStateConfig: EmptyStateConfig
}

export type EventStatus = 'WAITING' | 'ONAIR' | 'ENDED'
export type EventFilterTab = 'ALL' | 'ONAIR' | 'UPCOMING' | 'COMPLETED'

export interface TabConfig {
  key: EventFilterTab
  label: string
  count?: number
}

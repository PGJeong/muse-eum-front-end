// 기존 타입들 (유지)
export type EventFilterTab = 'ALL' | 'ONGOING' | 'UPCOMING' | 'COMPLETED'

export interface TabConfig {
  value: EventFilterTab
  label: string
  count?: number
}

export interface EmptyStateConfig {
  type: 'no-events' | 'no-search-results' | 'error'
  title: string
  description: string
  actionButton?: {
    text: string
    action: () => void
  }
}

// 🆕 정렬 관련 타입 추가
export type SortOption = 'latest' | 'oldest'

export interface SortConfig {
  value: SortOption
  label: string
}

// 정렬 옵션 상수
export const SORT_OPTIONS: SortConfig[] = [
  { value: 'latest', label: '최신순' },
  { value: 'oldest', label: '오래된순' },
]

// 🆕 페이지네이션 관련 타입 추가
export interface PaginationState {
  nextCursor: number | null
  hasNext: boolean
  pageSize: number
  loading: boolean
  loadingMore: boolean
}

export interface PaginationConfig {
  initialPageSize?: number
  maxPageSize?: number
}

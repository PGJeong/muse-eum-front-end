// 기존 타입들 (유지)
export type EventFilterTab = 'ALL' | 'ONGOING' | 'UPCOMING' | 'COMPLETED'

export interface TabConfig {
  key: EventFilterTab
  value: EventFilterTab
  label: string
  count?: number
}

export interface EmptyStateConfig {
  type: 'no-events' | 'no-search-results' | 'no-filtered-results' | 'error'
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
  { value: 'latest', label: '최신 순' },
  { value: 'oldest', label: '오래된 순' },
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

// API 응답 관련 타입
export interface ApiResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result?: any
}

// 연결 상태 타입
export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error' | 'disconnected'

// 이벤트 리스트 설정 타입
export interface EventListConfig {
  title?: string
  showCreateButton?: boolean
  createButtonText?: string
  createButtonPath?: string
  pageSize?: number
  sortBy?: SortOption
  filterBy?: EventFilterTab
  emptyStateConfig?: EmptyStateConfig
}

// 연결 토큰 응답 타입
export interface ConnectionTokenResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: {
    token: string
  }
}

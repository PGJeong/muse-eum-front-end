export interface Event {
  id: number // string이 아니라 number
  name: string // title이 아니라 name
  imageUrl: string
  startAt: string // date가 아니라 startAt
  endAt: string // 추가 필드
  status: 'WAITING' | 'ONAIR' | 'ENDED' // 실제 서버 상태값에 맞게 수정
  // 🆕 추가 필드들 (실제 서버 응답에 포함된 필드들)
  description?: string // 이벤트 설명
  calltime?: number // 통화 시간
  breaktime?: number // 휴식 시간
  notice?: string // 공지사항
  managerUuId?: string // 매니저 UUID
}

// 실제 서버 응답에 맞게 수정
export interface EventListResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: {
    pageSize: number
    hasNext: boolean
    nextCursor: number
    content: Event[] // 실제 이벤트 배열
  }
}

// 실제 서버 응답에 맞게 수정
export interface EventDetailResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: {
    event: Event // event 객체로 감싸져 있음
  }
}

// 🆕 공지사항 API 응답 타입 추가
export interface NoticeResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: {
    notice: string // 공지사항 텍스트 (줄바꿈으로 구분된 여러 공지사항)
  }
}

export interface EventCreateRequest {
  name: string
  imageUrl: string
  startAt: string
  endAt: string
  breaktime: number
  calltime: number
  notice: string
}

// 실제 서버 응답에 맞게 수정
export interface EventCreateResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result?: {
    eventId: string
  }
}

export interface Photo {
  id: string
  url: string
  memberId: string
  timestamp: string
}

export interface Member {
  id: string
  name: string
  photos: Photo[]
  smileDetectionPhotos?: Photo[]
  realtimePhotos?: Photo[]
  videoUrl?: string
  videos?: Video[]
  profileImageUrl?: string
  order?: number
}

export interface Video {
  id: string
  url: string
  memberId: string
  duration: number
  timestamp: string
  thumbnailUrl?: string
}

export interface Photobook {
  id: string;
  title: string;
  artist: string;
  coverImage: string;
  eventName: string;
  releaseDate: string;
  description?: string;
  members?: string[];
  smileDetectionCompleted?: boolean;
}

// 백엔드 API 응답 형식에 맞는 타입들
export interface PhotobookListItem {
  eventId: number
  photobookId: number
  eventName: string
}

export interface PhotobookListResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: {
    photobookList: PhotobookListItem[]
    totalCount: number
  }
}

// 페이지네이션된 포토북 목록 API 응답 타입
export interface PaginatedPhotobookListItem {
  photobookId: number
  eventId: number
  eventName: string
  imageUrl: string | null
  startAt: string
}

export interface PaginatedPhotobookListResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: {
    content: PaginatedPhotobookListItem[]
    nextCursor: number | null
    hasNext: boolean
    pageSize: number | null
    pageNo: null
  }
}

// 웃음탐지 관련 타입들
export interface SmileStatusResponse {
  httpStatus: {
    error: boolean
    is4xxClientError: boolean
    is5xxServerError: boolean
    is1xxInformational: boolean
    is2xxSuccessful: boolean
    is3xxRedirection: boolean
  }
  isSuccess: boolean
  message: string
  code: number
  result: {
    finalImageUrl: string
    artistUuid: string
    artistName: string
  }[]
}

export interface SmileCandidatesResponse {
  httpStatus: {
    error: boolean
    is4xxClientError: boolean
    is5xxServerError: boolean
    is1xxInformational: boolean
    is2xxSuccessful: boolean
    is3xxRedirection: boolean
  }
  isSuccess: boolean
  message: string
  code: number
  result: {
    photobookId: number
    artistUuid: string
    imageUrl: string[]
  }
}

export interface SmileFinalResponse {
  httpStatus: {
    error: boolean
    is4xxClientError: boolean
    is5xxServerError: boolean
    is1xxInformational: boolean
    is2xxSuccessful: boolean
    is3xxRedirection: boolean
  }
  isSuccess: boolean
  message: string
  code: number
  result: {
    finalImageUrl: string
    artistUuid: string
    artistName: string
  }[]
}

// 웃음탐지 선택 저장 요청 타입
export interface SmileSelectionRequest {
  selectedImages: string[] // 선택된 이미지 URL 배열
  artistUuid: string
}

export interface SmileSelectionResponse {
  httpStatus: {
    error: boolean
    is4xxClientError: boolean
    is5xxServerError: boolean
    is1xxInformational: boolean
    is2xxSuccessful: boolean
    is3xxRedirection: boolean
  }
  isSuccess: boolean
  message: string
  code: number
  result: {
    finalImageUrl: string
    artistUuid: string
    artistName: string
  }[]
}

// 웃음탐지 상태 변경 응답 타입
export interface SmileStatusUpdateResponse {
  httpStatus: {
    error: boolean
    is4xxClientError: boolean
    is5xxServerError: boolean
    is1xxInformational: boolean
    is2xxSuccessful: boolean
    is3xxRedirection: boolean
  }
  isSuccess: boolean
  message: string
  code: number
  result: {}
}

export interface PhotobookSearchParams {
  eventName?: string
}

// 실시간 기념사진 관련 타입들
export interface LivePhotoItem {
  artistUuid: string
  artistName: string
  imageUrl: string
  type: string
}

export interface LivePhotosResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: {
    totalCount: number
    livePhotoList: LivePhotoItem[]
  }
}

// 비디오 관련 타입들
export interface VideoItem {
  videoRecordingId: number
  fileUrl: string
  duration: number
  artistUuid: string
  thumbnailUrl?: string
}

export interface VideoResponse {
  httpStatus: {
    error: boolean
    is4xxClientError: boolean
    is5xxServerError: boolean
    is1xxInformational: boolean
    is2xxSuccessful: boolean
    is3xxRedirection: boolean
  }
  isSuccess: boolean
  message: string
  code: number
  result: VideoItem[]
}

// 아티스트 관련 타입들
export interface EventArtist {
  artistUuid: string
  artistName: string
  profileImageUrl: string
  order: number
}

export interface EventArtistsResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: EventArtist[]
}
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

export interface PhotobookSearchParams {
  eventName?: string
} 
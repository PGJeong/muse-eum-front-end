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
  id: string
  title: string
  artist: string
  coverImage: string
  releaseDate: string
  eventName: string
  description?: string
  members?: Member[]
  smileDetectionCompleted?: boolean
}

export interface PhotobookSearchParams {
  eventName?: string
} 
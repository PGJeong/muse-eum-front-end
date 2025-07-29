export interface Photobook {
  id: string
  title: string
  artist: string
  coverImage: string
  releaseDate: string
  eventName: string
  description?: string
}

export interface PhotobookSearchParams {
  eventName?: string
} 
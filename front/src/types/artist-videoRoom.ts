export interface ArtistTokenResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: {
    token: string
    connectionId: string
  }
}

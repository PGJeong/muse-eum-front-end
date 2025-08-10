import { create } from 'zustand'
import { Session, Publisher } from 'openvidu-browser'
import { openViduService } from '../services/OpenViduService'
import { eventAPI } from '../api/event'

interface VideoRoomState {
  // 기본 상태
  micOn: boolean
  camOn: boolean
  translationOn: boolean
  sidebarOpen: boolean
  photoModeOpen: boolean
  reportModalOpen: boolean // 🆕 신고 모달 상태
  currentPhotoIndex: number

  // OpenVidu 관련 상태 🆕
  session: Session | null
  publisher: Publisher | null
  stream: MediaStream | null
  isConnecting: boolean
  connectionError: string | null

  // Actions
  setMicOn: (value: boolean) => void
  setCamOn: (value: boolean) => void
  setTranslationOn: (value: boolean) => void
  setSidebarOpen: (value: boolean) => void
  setPhotoModeOpen: (value: boolean) => void
  setReportModalOpen: (value: boolean) => void // 🆕
  setCurrentPhotoIndex: (value: number) => void
  setStream: (stream: MediaStream | null) => void
  setSession: (session: Session | null) => void // 🆕
  setPublisher: (publisher: Publisher | null) => void // 🆕
  setIsConnecting: (value: boolean) => void // 🆕
  setConnectionError: (error: string | null) => void // 🆕

  // 복합 액션
  toggleCamera: () => Promise<void>
  toggleMicrophone: () => void // 🆕
  resetPhotoMode: () => void
  connectToVideoRoom: (eventId: string, providedToken?: string) => Promise<void> // 🆕
  disconnectFromVideoRoom: () => void // 🆕
}

export const useVideoRoomStore = create<VideoRoomState>((set, get) => ({
  // 초기 상태
  micOn: false,
  camOn: false,
  translationOn: true,
  sidebarOpen: true,
  photoModeOpen: false,
  reportModalOpen: false, // 🆕
  currentPhotoIndex: 1,

  // 🆕 OpenVidu 초기 상태
  session: null,
  publisher: null,
  stream: null,
  isConnecting: false,
  connectionError: null,

  // 기본 setter들
  setMicOn: (value) => set({ micOn: value }),
  setCamOn: (value) => set({ camOn: value }),
  setTranslationOn: (value) => set({ translationOn: value }),
  setSidebarOpen: (value) => set({ sidebarOpen: value }),
  setPhotoModeOpen: (value) => set({ photoModeOpen: value }),
  setReportModalOpen: (value) => set({ reportModalOpen: value }), // 🆕
  setCurrentPhotoIndex: (value) => set({ currentPhotoIndex: value }),
  setStream: (stream) => set({ stream }),
  setSession: (session) => set({ session }), // 🆕
  setPublisher: (publisher) => set({ publisher }), // 🆕
  setIsConnecting: (value) => set({ isConnecting: value }), // 🆕
  setConnectionError: (error) => set({ connectionError: error }), // 🆕

  // 🆕 OpenVidu 영상통화 연결 (팬용)
  connectToVideoRoom: async (eventId: string, providedToken?: string) => {
    const {
      setIsConnecting,
      setConnectionError,
      setSession,
      setPublisher,
      setStream,
      setCamOn,
      setMicOn,
    } = get()

    try {
      setIsConnecting(true)
      setConnectionError(null)
      console.log('팬 영상통화 연결 시작, eventId:', eventId)

      let tokenToUse: string
      let sessionIdToUse: string

      if (providedToken) {
        console.log(
          'SSE로 받은 토큰 사용:',
          providedToken.substring(0, 20) + '...',
        )

        if (providedToken.startsWith('wss://')) {
          // 🆕 전체 WebSocket URL을 그대로 토큰으로 사용
          console.log('전체 WebSocket URL을 토큰으로 사용')
          tokenToUse = providedToken
          sessionIdToUse = `fan-session-${eventId}` // 이건 사실상 사용되지 않음

          // 🆕 sessionId에서 artistUuid 추출
          try {
            const url = new URL(providedToken)
            const sessionId = url.searchParams.get('sessionId') || ''
            // video_session-1-44444444-4444-4444-4444-444444444444
            const parts = sessionId.split('-')
            if (parts.length >= 6) {
              const extractedArtistUuid = parts.slice(2).join('-') // 44444444-4444-4444-4444-444444444444
              console.log('추출된 artistUuid:', extractedArtistUuid)
              // 나중에 필요하면 사용할 수 있도록 저장
              sessionStorage.setItem('currentArtistUuid', extractedArtistUuid)
            }
          } catch (error) {
            console.warn('sessionId에서 artistUuid 추출 실패:', error)
          }
        } else {
          tokenToUse = providedToken
          sessionIdToUse = `fan-session-${eventId}`
        }
      } else {
        // 기존 로직: API에서 토큰 발급 (팬용 API)
        console.log('기본 API로 팬 토큰 발급 시작')

        // 🆕 sessionStorage에서 artistUuid 가져오기 (SSE 토큰에서 추출한 것)
        const artistUuid =
          sessionStorage.getItem('currentArtistUuid') ||
          '44444444-4444-4444-4444-444444444444'
        console.log('사용할 artistUuid:', artistUuid)

        const tokenResponse = await eventAPI.getFanConnectionToken(
          parseInt(eventId),
          artistUuid,
        )
        console.log('팬 토큰 발급 성공:', tokenResponse)

        if (!tokenResponse.result?.token) {
          throw new Error('토큰이 응답에 포함되지 않았습니다')
        }

        tokenToUse = tokenResponse.result.token
        sessionIdToUse = tokenResponse.result.connectionId
      }

      // 2. OpenVidu 연결
      console.log('OpenVidu 연결 시작, sessionId:', sessionIdToUse)
      const { session, publisher } = await openViduService.connect({
        token: tokenToUse,
        sessionId: sessionIdToUse,
      })

      // 3. 상태 업데이트
      setSession(session)
      setPublisher(publisher)

      // 4. 스트림 상태 동기화 (기존 컴포넌트 호환성을 위해)
      if (publisher && publisher.stream && publisher.stream.getMediaStream()) {
        setStream(publisher.stream.getMediaStream())
      }

      // 5. 초기 카메라/마이크 상태 설정
      setCamOn(true)
      setMicOn(true)

      console.log('팬 영상통화 연결 완료')
    } catch (error) {
      console.error('팬 영상통화 연결 실패:', error)
      const errorMessage =
        error instanceof Error ? error.message : '연결에 실패했습니다'
      setConnectionError(errorMessage)

      // 실패 시 상태 초기화
      setSession(null)
      setPublisher(null)
      setStream(null)
      setCamOn(false)
      setMicOn(false)
    } finally {
      setIsConnecting(false)
    }
  },

  // 카메라 토글 (OpenVidu 기반)
  toggleCamera: async () => {
    const { camOn, publisher, setCamOn } = get()

    if (publisher) {
      // OpenVidu 퍼블리셔를 통한 카메라 토글
      openViduService.toggleCamera()
      setCamOn(!camOn)
      console.log('팬 OpenVidu 카메라 토글:', !camOn)
    } else {
      console.warn('퍼블리셔가 없어 카메라를 토글할 수 없습니다')
    }
  },

  // 🆕 마이크 토글 (OpenVidu 기반)
  toggleMicrophone: () => {
    const { micOn, publisher, setMicOn } = get()

    if (publisher) {
      // OpenVidu 퍼블리셔를 통한 마이크 토글
      openViduService.toggleMicrophone()
      setMicOn(!micOn)
      console.log('팬 OpenVidu 마이크 토글:', !micOn)
    } else {
      console.warn('퍼블리셔가 없어 마이크를 토글할 수 없습니다')
    }
  },

  // 🆕 영상통화 연결 해제
  disconnectFromVideoRoom: () => {
    const {
      setSession,
      setPublisher,
      setStream,
      setCamOn,
      setMicOn,
      setConnectionError,
    } = get()

    try {
      openViduService.disconnect()

      // 상태 초기화
      setSession(null)
      setPublisher(null)
      setStream(null)
      setCamOn(false)
      setMicOn(false)
      setConnectionError(null)

      console.log('팬 영상통화 연결 해제 완료')
    } catch (error) {
      console.error('팬 영상통화 연결 해제 중 오류:', error)
    }
  },

  // 포토 모드 리셋
  resetPhotoMode: () =>
    set({
      photoModeOpen: false,
      currentPhotoIndex: 1,
    }),
}))

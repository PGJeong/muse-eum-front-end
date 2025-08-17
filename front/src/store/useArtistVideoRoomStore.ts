// src/store/useArtistVideoRoomStore.ts
import { create } from 'zustand'
import { Session, Publisher } from 'openvidu-browser'
import { openViduService } from '../services/OpenViduService'
import { eventAPI } from '../api/event'
import { sseManager } from '../utils/sseManager'
import { useAuthStore } from './useAuthStore'
import useSSEStore from './useSSEStore'
import type { ConnectionStatus } from '@/types/common'

interface VideoRoomState {
  // 기본 상태
  micOn: boolean
  camOn: boolean
  translationOn: boolean
  sidebarOpen: boolean
  photoModeOpen: boolean
  reportModalOpen: boolean
  currentPhotoIndex: number

  // OpenVidu 관련 상태
  session: Session | null
  publisher: Publisher | null
  stream: MediaStream | null // 기존 호환성을 위해 유지
  isConnecting: boolean
  connectionError: string | null

  // SSE 관련 상태
  sseConnectionStatus: ConnectionStatus
  nextToken: string | null

  // Actions
  setMicOn: (value: boolean) => void
  setCamOn: (value: boolean) => void
  setTranslationOn: (value: boolean) => void
  setSidebarOpen: (value: boolean) => void
  setPhotoModeOpen: (value: boolean) => void
  setReportModalOpen: (value: boolean) => void
  setCurrentPhotoIndex: (value: number) => void
  setStream: (stream: MediaStream | null) => void
  setSession: (session: Session | null) => void
  setPublisher: (publisher: Publisher | null) => void
  setIsConnecting: (value: boolean) => void
  setConnectionError: (error: string | null) => void

  // SSE Actions
  setSseConnectionStatus: (status: ConnectionStatus) => void
  setNextToken: (token: string | null) => void
  connectToSSE: (eventId: string) => void

  // 채팅 상대 UUID (아티스트 ↔ 팬 1:1 채팅용)
  chatPeerUuid: string | null
  setChatPeerUuid: (uuid: string | null) => void

  // 아티스트 타이머 제어
  hasFanInSession: boolean
  setHasFanInSession: (hasFan: boolean) => void

  // OpenVidu 복합 액션
  connectToVideoRoom: (eventId: string, providedToken?: string) => Promise<void>
  toggleCamera: () => Promise<void>
  toggleMicrophone: () => void
  disconnectFromVideoRoom: () => void
  resetPhotoMode: () => void
}

export const useArtistVideoRoomStore = create<VideoRoomState>((set, get) => ({
  // 초기 상태
  micOn: false,
  camOn: false,
  translationOn: true,
  sidebarOpen: true,
  photoModeOpen: false,
  reportModalOpen: false,
  currentPhotoIndex: 1,
  session: null,
  publisher: null,
  stream: null,
  isConnecting: false,
  connectionError: null,

  // SSE 초기 상태
  sseConnectionStatus: 'disconnected',
  nextToken: null,

  // 채팅 상대 UUID 초기값
  chatPeerUuid: null,

  // 아티스트 타이머 초기값
  hasFanInSession: false,

  // 기본 setter들
  setMicOn: (value) => set({ micOn: value }),
  setCamOn: (value) => set({ camOn: value }),
  setTranslationOn: (value) => set({ translationOn: value }),
  setSidebarOpen: (value) => set({ sidebarOpen: value }),
  setPhotoModeOpen: (value) => set({ photoModeOpen: value }),
  setReportModalOpen: (value) => set({ reportModalOpen: value }),
  setCurrentPhotoIndex: (value) => set({ currentPhotoIndex: value }),
  setStream: (stream) => set({ stream }),
  setSession: (session) => set({ session }),
  setPublisher: (publisher) => set({ publisher }),
  setIsConnecting: (value) => set({ isConnecting: value }),
  setConnectionError: (error) => set({ connectionError: error }),

  // SSE setter들
  setSseConnectionStatus: (status) => set({ sseConnectionStatus: status }),
  setNextToken: (token) => set({ nextToken: token }),
  setChatPeerUuid: (uuid) => set({ chatPeerUuid: uuid }),
  setHasFanInSession: (hasFan) => set({ hasFanInSession: hasFan }),

  // SSE 연결 함수 (아티스트용)
  connectToSSE: (eventId: string) => {
    const { setSseConnectionStatus, setNextToken } = get()
    const { user } = useAuthStore.getState()

    if (!user) {
      console.error('[ArtistVideoRoom] 사용자 정보가 없어 SSE 연결 불가')
      return
    }

    console.log(
      `[ArtistVideoRoom] SSE 연결 시작 - User: ${user.role}, Event: ${eventId}`,
    )

    setSseConnectionStatus('connecting')

    // useSSEStore를 통한 연결
    useSSEStore
      .getState()
      .connect(parseInt(eventId))
      .then(() => {
        console.log('[ArtistVideoRoom] SSE 연결 성공')
        setSseConnectionStatus('connected')
      })
      .catch((error) => {
        console.error('[ArtistVideoRoom] SSE 연결 실패:', error)
        setSseConnectionStatus('error')
      })

    // 아티스트용 이벤트 리스너 설정
    if (user.role === 'ARTIST') {
      // 🔥 중요: 아티스트는 NEXT_ARTIST_TOKEN을 받아도 세션을 나가지 않음!
      sseManager.addEventListener('NEXT_ARTIST_TOKEN', (event) => {
        try {
          const payload = JSON.parse(event.data)
          console.log(
            '[ArtistVideoRoom] NEXT_ARTIST_TOKEN 수신 (아티스트는 세션 유지):',
            payload.data,
          )
          setNextToken(payload.data)

          // 🔥 아티스트는 세션을 나가지 않고 현재 세션에서 다음 팬을 기다림!
          console.log(
            '[ArtistVideoRoom] 아티스트는 현재 세션에서 다음 팬을 기다립니다.',
          )
        } catch (error) {
          console.error('[ArtistVideoRoom] NEXT_ARTIST_TOKEN 파싱 오류:', error)
        }
      })

      // 아티스트용 세션 제어 이벤트
      sseManager.addEventListener('SESSION_CONTROL', (event) => {
        try {
          const control = JSON.parse(event.data)
          console.log('[ArtistVideoRoom] 세션 제어 이벤트:', control)
          // 아티스트 세션 제어 로직 추가 가능
        } catch (error) {
          console.error('[ArtistVideoRoom] 세션 제어 파싱 오류:', error)
        }
      })

      // // EVENT_END SSE 이벤트 리스너 (서버 → 아티스트)
      // sseManager.addEventListener('EVENT_END', async (event) => {
      //   try {
      //     console.log('[ARTIST] EVENT_END SSE 수신:', event.data)

      //     // 전체 세션 정리
      //     get().disconnectFromVideoRoom()

      //     // SSE 연결도 해제
      //     useSSEStore.getState().disconnect()

      //     // 메인 페이지로 이동
      //     console.log('[ARTIST] 메인 페이지로 이동 (EVENT_END)')
      //     window.location.href = '/'
      //   } catch (error) {
      //     console.error('[ARTIST] EVENT_END 처리 오류:', error)
      //   }
      // })
    }
  },

  // 🆕 OpenVidu 영상통화 연결 (SSE 토큰 지원 추가)
  connectToVideoRoom: async (eventId: string, providedToken?: string) => {
    const {
      setIsConnecting,
      setConnectionError,
      setSession,
      setPublisher,
      setStream,
      setCamOn,
      setMicOn,
      setChatPeerUuid,
    } = get()

    try {
      setIsConnecting(true)
      setConnectionError(null)
      console.log('아티스트 영상통화 연결 시작, eventId:', eventId)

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
          sessionIdToUse = `artist-session-${eventId}` // 이건 사실상 사용되지 않음
        } else {
          tokenToUse = providedToken
          sessionIdToUse = `artist-session-${eventId}`
        }
      } else {
        // 기존 로직: API에서 토큰 발급
        console.log('기본 API로 토큰 발급 시작')
        const tokenResponse = await eventAPI.getArtistVideoRoomToken(
          parseInt(eventId),
        )
        console.log('아티스트 토큰 발급 성공:', tokenResponse)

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

      // 3-1. Signal 이벤트 리스너 등록 (포토모드 동기화)
      session.on('signal:photo-mode', (event: any) => {
        console.log('포토모드 signal 수신:', event.data)
        const { setPhotoModeOpen } = get()

        if (event.data === 'open') {
          setPhotoModeOpen(true)
          console.log('팬이 포토모드를 열었습니다')
        } else if (event.data === 'close') {
          setPhotoModeOpen(false)
          console.log('팬이 포토모드를 닫았습니다')
        }
      })

      // 3-2. 접속 중인 팬의 UUID를 채팅 상대에 설정 (가능한 경우)
      try {
        const currentConnections = session?.connection
        if (currentConnections) {
          // OpenVidu에서 팬 UUID가 connection.data 등에 포함되는 경우 해당 값을 파싱해야 함
          // 여기서는 백엔드에서 STOMP 메시지의 senderUuid/receiverUuid로도 상호 인식되므로,
          // 우선 undefined에 대비하여 null로 초기화
          setChatPeerUuid(null)
        }
      } catch {}

      // 4. 스트림 상태 동기화 (기존 컴포넌트 호환성을 위해)
      if (publisher && publisher.stream && publisher.stream.getMediaStream()) {
        setStream(publisher.stream.getMediaStream())
      }

      // 5. 초기 카메라/마이크 상태 설정
      setCamOn(true)
      setMicOn(true)

      // 6. SSE 연결 시작 (OpenVidu 연결 성공 후)
      get().connectToSSE(eventId)

      console.log('아티스트 영상통화 및 SSE 연결 완료')
    } catch (error) {
      console.error('아티스트 영상통화 연결 실패:', error)
      const errorMessage =
        error instanceof Error ? error.message : '연결에 실패했습니다'
      setConnectionError(errorMessage)

      // 실패 시 상태 초기화
      setSession(null)
      setPublisher(null)
      setStream(null)
      setCamOn(false)
      setMicOn(false)
      setChatPeerUuid(null)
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
      console.log('아티스트 OpenVidu 카메라 토글:', !camOn)
    } else {
      console.warn('퍼블리셔가 없어 카메라를 토글할 수 없습니다')
    }
  },

  // 마이크 토글 (OpenVidu 기반)
  toggleMicrophone: () => {
    const { micOn, publisher, setMicOn } = get()

    if (publisher) {
      // OpenVidu 퍼블리셔를 통한 마이크 토글
      openViduService.toggleMicrophone()
      setMicOn(!micOn)
      console.log('아티스트 OpenVidu 마이크 토글:', !micOn)
    } else {
      console.warn('퍼블리셔가 없어 마이크를 토글할 수 없습니다')
    }
  },

  // 영상통화 연결 해제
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
      set({ chatPeerUuid: null })

      console.log('아티스트 영상통화 연결 해제 완료')
    } catch (error) {
      console.error('아티스트 영상통화 연결 해제 중 오류:', error)
    }
  },

  // 포토 모드 리셋
  resetPhotoMode: () =>
    set({
      photoModeOpen: false,
      currentPhotoIndex: 1,
    }),
}))

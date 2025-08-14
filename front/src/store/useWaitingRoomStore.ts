// src/store/useWaitingRoomStore.ts - 수정사항 반영된 완전한 코드
import { create } from 'zustand'
import { Session, Publisher } from 'openvidu-browser'
import { openViduService } from '../services/OpenViduService'
import { eventAPI } from '../api/event'
import { sseManager } from '../utils/sseManager'
import { useAuthStore } from './useAuthStore'
import type { ConnectionStatus } from '@/types/common'

interface WaitingRoomState {
  // 기본 상태
  micOn: boolean
  camOn: boolean
  translationOn: boolean
  sidebarOpen: boolean
  photoModeOpen: boolean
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
  queuePosition: number | null
  isMyTurn: boolean
  roomStatus: any
  fanList: any[]

  // 채팅 상대 UUID (팬 ↔ 아티스트 1:1 채팅용)
  chatPeerUuid: string | null

  // 기본 Actions
  setMicOn: (value: boolean) => void
  setCamOn: (value: boolean) => void
  setTranslationOn: (value: boolean) => void
  setSidebarOpen: (value: boolean) => void
  setPhotoModeOpen: (value: boolean) => void
  setCurrentPhotoIndex: (value: number) => void
  setStream: (stream: MediaStream | null) => void
  setSession: (session: Session | null) => void
  setPublisher: (publisher: Publisher | null) => void
  setIsConnecting: (value: boolean) => void
  setConnectionError: (error: string | null) => void

  // SSE Actions
  setSseConnectionStatus: (status: ConnectionStatus) => void
  setNextToken: (token: string | null) => void
  setQueuePosition: (position: number | null) => void
  setIsMyTurn: (isMyTurn: boolean) => void
  setRoomStatus: (status: any) => void
  setFanList: (fanList: any[]) => void
  setChatPeerUuid: (uuid: string | null) => void
  connectToSSE: (eventId: string) => void
  disconnectFromSSE: () => void

  // OpenVidu 복합 액션
  connectToWaitingRoom: (eventId: string) => Promise<void>
  toggleCamera: () => Promise<void>
  toggleMicrophone: () => void
  disconnectFromWaitingRoom: () => void
  resetPhotoMode: () => void
}

export const useWaitingRoomStore = create<WaitingRoomState>((set, get) => ({
  // 초기 상태
  micOn: false,
  camOn: false,
  translationOn: true,
  sidebarOpen: true,
  photoModeOpen: false,
  currentPhotoIndex: 1,

  // OpenVidu 초기 상태
  session: null,
  publisher: null,
  stream: null,
  isConnecting: false,
  connectionError: null,

  // SSE 초기 상태
  sseConnectionStatus: 'disconnected',
  nextToken: null,
  queuePosition: null,
  isMyTurn: false,
  roomStatus: null,
  fanList: [],

  // 채팅 상대 UUID 초기값
  chatPeerUuid: null,

  // 기본 setter들
  setMicOn: (value) => set({ micOn: value }),
  setCamOn: (value) => set({ camOn: value }),
  setTranslationOn: (value) => set({ translationOn: value }),
  setSidebarOpen: (value) => set({ sidebarOpen: value }),
  setPhotoModeOpen: (value) => set({ photoModeOpen: value }),
  setCurrentPhotoIndex: (value) => set({ currentPhotoIndex: value }),
  setStream: (stream) => set({ stream }),
  setSession: (session) => set({ session }),
  setPublisher: (publisher) => set({ publisher }),
  setIsConnecting: (value) => set({ isConnecting: value }),
  setConnectionError: (error) => set({ connectionError: error }),

  // SSE setter들
  setSseConnectionStatus: (status) => set({ sseConnectionStatus: status }),
  setNextToken: (token) => set({ nextToken: token }),
  setQueuePosition: (position) => set({ queuePosition: position }),
  setIsMyTurn: (isMyTurn) => set({ isMyTurn }),
  setRoomStatus: (status) => set({ roomStatus: status }),
  setFanList: (fanList) => set({ fanList }),
  setChatPeerUuid: (uuid) => set({ chatPeerUuid: uuid }),

  // SSE 연결 함수 (fetch 기반)
  connectToSSE: (eventId: string) => {
    const {
      setSseConnectionStatus,
      setNextToken,
      setQueuePosition,
      setIsMyTurn,
      setRoomStatus,
      setFanList,
    } = get()
    const { user } = useAuthStore.getState()

    if (!user) {
      console.error('사용자 정보가 없어 SSE 연결 불가')
      return
    }

    console.log(`SSE 연결 시작 - User: ${user.role}, Event: ${eventId}`)

    setSseConnectionStatus('connecting')

    // fetch 기반 연결 (Promise 기반)
    sseManager
      .connect(parseInt(eventId))
      .then(() => {
        console.log('SSE 연결 성공')
        setSseConnectionStatus('connected')
      })
      .catch((error) => {
        console.error('SSE 연결 실패:', error)
        setSseConnectionStatus('error')
      })

    // 역할별 이벤트 리스너 설정
    if (user.role === 'FAN') {
      // 🆕 다음 아티스트 토큰 수신 (페이지 전환 로직 추가)
      sseManager.addEventListener('NEXT_ARTIST_TOKEN', (event) => {
        try {
          const payload = JSON.parse(event.data)
          console.log('다음 아티스트 토큰 수신:', payload.data)
          setNextToken(payload.data)

          // 🆕 페이지 전환 로직 추가
          console.log('아티스트 영상통화로 페이지 이동 시작')
          window.location.href = `/video-room/${eventId}?token=${encodeURIComponent(payload.data)}`
        } catch (error) {
          console.error('토큰 파싱 오류:', error)
        }
      })

      // 대기 순서 업데이트
      sseManager.addEventListener('QUEUE_UPDATE', (event) => {
        try {
          const payload = JSON.parse(event.data)
          console.log('대기 순서 업데이트:', payload.position)
          setQueuePosition(payload.position)
        } catch (error) {
          console.error('대기순서 파싱 오류:', error)
        }
      })

      // 내 차례 알림
      sseManager.addEventListener('YOUR_TURN', (_event) => {
        console.log('내 차례 알림!')
        setIsMyTurn(true)
      })
    }

    if (user.role === 'MANAGER') {
      // 방 상태 업데이트
      sseManager.addEventListener('ROOM_STATUS', (event) => {
        try {
          const data = JSON.parse(event.data)
          console.log('방 상태 업데이트:', data)
          setRoomStatus(data)
          setFanList(data.waitingFans || [])
        } catch (error) {
          console.error('방 상태 파싱 오류:', error)
        }
      })

      // 새 팬 입장
      sseManager.addEventListener('FAN_JOINED', (event) => {
        try {
          const newFan = JSON.parse(event.data)
          console.log('새 팬 입장:', newFan)
          const { fanList } = get()
          setFanList([...fanList, newFan])
        } catch (error) {
          console.error('팬 입장 파싱 오류:', error)
        }
      })
    }

    if (user.role === 'ARTIST') {
      // 아티스트용 이벤트 리스너
      sseManager.addEventListener('SESSION_CONTROL', (event) => {
        try {
          const control = JSON.parse(event.data)
          console.log('세션 제어 이벤트:', control)
          // 아티스트 세션 제어 로직 추가
        } catch (error) {
          console.error('세션 제어 파싱 오류:', error)
        }
      })
    }
  },

  // SSE 연결 해제
  disconnectFromSSE: () => {
    const {
      setSseConnectionStatus,
      setNextToken,
      setQueuePosition,
      setIsMyTurn,
      setRoomStatus,
      setFanList,
    } = get()

    console.log('SSE 연결 해제')
    sseManager.disconnect()

    // SSE 상태 초기화
    setSseConnectionStatus('disconnected')
    setNextToken(null)
    setQueuePosition(null)
    setIsMyTurn(false)
    setRoomStatus(null)
    setFanList([])
  },

  // OpenVidu 대기실 연결 (SSE 연결 포함)
  connectToWaitingRoom: async (eventId: string) => {
    const {
      setIsConnecting,
      setConnectionError,
      setSession,
      setPublisher,
      setStream,
      setCamOn,
      setMicOn,
      connectToSSE,
      setChatPeerUuid,
    } = get()

    try {
      setIsConnecting(true)
      setConnectionError(null)
      console.log('대기실 연결 시작, eventId:', eventId)

      // 1. API에서 토큰 발급
      const tokenResponse = await eventAPI.getFanWaitingRoomToken(
        parseInt(eventId),
      )
      console.log('토큰 발급 성공:', tokenResponse)

      if (!tokenResponse.result?.token) {
        throw new Error('토큰이 응답에 포함되지 않았습니다')
      }

      // 2. OpenVidu 연결
      const { session, publisher } = await openViduService.connect({
        token: tokenResponse.result.token,
        sessionId: tokenResponse.result.connectionId,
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

      // 6. SSE 연결 시작 (OpenVidu 연결 성공 후)
      connectToSSE(eventId)

      // 대기실 단계에서는 이벤트 주최 매니저와 1:1 채팅 연결
      try {
        const eventDetail = await eventAPI.getEvent(String(eventId))
        const managerUuid = (eventDetail as any)?.result?.managerUuId
        if (managerUuid) {
          setChatPeerUuid(managerUuid)
          console.log('대기실 채팅 상대(매니저) 설정:', managerUuid)
        } else {
          console.warn('이벤트 상세에 managerUuid가 없습니다')
        }
      } catch (e) {
        console.warn('매니저 UUID 조회 실패:', e)
      }

      console.log('대기실 및 SSE 연결 완료')
    } catch (error) {
      console.error('대기실 연결 실패:', error)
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
      console.log('OpenVidu 카메라 토글:', !camOn)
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
      console.log('OpenVidu 마이크 토글:', !micOn)
    } else {
      console.warn('퍼블리셔가 없어 마이크를 토글할 수 없습니다')
    }
  },

  // 대기실 연결 해제 (SSE 연결 해제 포함)
  disconnectFromWaitingRoom: () => {
    const {
      setSession,
      setPublisher,
      setStream,
      setCamOn,
      setMicOn,
      setConnectionError,
      disconnectFromSSE,
    } = get()

    try {
      // OpenVidu 연결 해제
      openViduService.disconnect()

      // SSE 연결 해제
      disconnectFromSSE()

      // 상태 초기화
      setSession(null)
      setPublisher(null)
      setStream(null)
      setCamOn(false)
      setMicOn(false)
      setConnectionError(null)
      set({ chatPeerUuid: null })

      console.log('대기실 및 SSE 연결 해제 완료')
    } catch (error) {
      console.error('대기실 연결 해제 중 오류:', error)
    }
  },

  // 포토 모드 리셋
  resetPhotoMode: () =>
    set({
      photoModeOpen: false,
      currentPhotoIndex: 1,
    }),
}))

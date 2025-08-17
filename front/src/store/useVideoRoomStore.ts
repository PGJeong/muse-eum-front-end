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
  stream: MediaStream | null
  isConnecting: boolean
  connectionError: string | null
  isSessionTransitioning: boolean // 🆕 세션 전환 중 상태

  // SSE 관련 상태 🆕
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
  setReportModalOpen: (value: boolean) => void
  setCurrentPhotoIndex: (value: number) => void
  setStream: (stream: MediaStream | null) => void
  setSession: (session: Session | null) => void
  setPublisher: (publisher: Publisher | null) => void
  setIsConnecting: (value: boolean) => void
  setConnectionError: (error: string | null) => void
  setIsSessionTransitioning: (value: boolean) => void // 🆕

  // SSE Actions 🆕
  setSseConnectionStatus: (status: ConnectionStatus) => void
  setNextToken: (token: string | null) => void
  setQueuePosition: (position: number | null) => void
  setIsMyTurn: (isMyTurn: boolean) => void
  setRoomStatus: (status: any) => void
  setFanList: (fanList: any[]) => void
  setChatPeerUuid: (uuid: string | null) => void
  connectToSSE: (eventId: string) => void

  // 복합 액션
  toggleCamera: () => Promise<void>
  toggleMicrophone: () => void
  resetPhotoMode: () => void
  connectToVideoRoom: (eventId: string, providedToken?: string) => Promise<void>
  disconnectFromVideoRoom: () => Promise<void>
  disconnectOpenViduSession: () => Promise<void>
}

export const useVideoRoomStore = create<VideoRoomState>((set, get) => ({
  // 초기 상태
  micOn: false,
  camOn: false,
  translationOn: true,
  sidebarOpen: true,
  photoModeOpen: false,
  reportModalOpen: false,
  currentPhotoIndex: 1,

  // OpenVidu 초기 상태
  session: null,
  publisher: null,
  stream: null,
  isConnecting: false,
  connectionError: null,
  isSessionTransitioning: false, // 🆕

  // SSE 초기 상태 🆕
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
  setPhotoModeOpen: async (value) => {
    set({ photoModeOpen: value })

    // OpenVidu signal로 아티스트에게 포토모드 상태 전송
    try {
      await openViduService.sendSignal('photo-mode', value ? 'open' : 'close')
      console.log('포토모드 signal 전송:', value ? 'open' : 'close')
    } catch (error) {
      console.error('포토모드 signal 전송 실패:', error)
    }
  },
  setReportModalOpen: (value) => set({ reportModalOpen: value }),
  setCurrentPhotoIndex: (value) => set({ currentPhotoIndex: value }),
  setStream: (stream) => set({ stream }),
  setSession: (session) => set({ session }),
  setPublisher: (publisher) => set({ publisher }),
  setIsConnecting: (value) => set({ isConnecting: value }),
  setConnectionError: (error) => set({ connectionError: error }),
  setIsSessionTransitioning: (value) => set({ isSessionTransitioning: value }), // 🆕

  // SSE setter들 🆕
  setSseConnectionStatus: (status) => set({ sseConnectionStatus: status }),
  setNextToken: (token) => set({ nextToken: token }),
  setQueuePosition: (position) => set({ queuePosition: position }),
  setIsMyTurn: (isMyTurn) => set({ isMyTurn }),
  setRoomStatus: (status) => set({ roomStatus: status }),
  setFanList: (fanList) => set({ fanList }),
  // 채팅 상대 UUID setter
  setChatPeerUuid: (uuid: string | null) => set({ chatPeerUuid: uuid }),

  // SSE 연결 함수 (useSSEStore 사용)
  connectToSSE: (eventId: string) => {
    const {
      setSseConnectionStatus,
      setNextToken,
      setQueuePosition,
      setIsMyTurn,
      setRoomStatus,
      setFanList,
      connectToVideoRoom,
      setChatPeerUuid,
    } = get()
    const { user } = useAuthStore.getState()

    if (!user) {
      console.error('사용자 정보가 없어 SSE 연결 불가')
      return
    }

    console.log(
      `[VideoRoom] SSE 연결 시작 - User: ${user.role}, Event: ${eventId}`,
    )

    setSseConnectionStatus('connecting')

    // useSSEStore를 통한 연결
    useSSEStore
      .getState()
      .connect(parseInt(eventId))
      .then(() => {
        console.log('[VideoRoom] SSE 연결 성공')
        setSseConnectionStatus('connected')
      })
      .catch((error) => {
        console.error('[VideoRoom] SSE 연결 실패:', error)
        setSseConnectionStatus('error')
      })

    // 역할별 이벤트 리스너 설정
    if (user.role === 'FAN') {
      // 🆕 다음 아티스트 토큰 수신 (영상통화 → 영상통화 전환)
      sseManager.addEventListener('NEXT_ARTIST_TOKEN', (event) => {
        try {
          const payload = JSON.parse(event.data)
          console.log('영상통화에서 다음 아티스트 토큰 수신:', payload.data)

          // 🆕 세션 전환 중 중복 실행 방지
          const { isSessionTransitioning, setIsSessionTransitioning } = get()
          if (isSessionTransitioning) {
            console.warn('세션 전환 중 - NEXT_ARTIST_TOKEN 이벤트 무시')
            return
          }

          setNextToken(payload.data)
          setIsSessionTransitioning(true) // 🆕 전환 시작 표시

          // 비동기 세션 전환 함수
          const switchToNextArtist = async () => {
            try {
              console.log('1. 현재 영상통화 세션 종료 시작')

              // OpenVidu 세션만 종료 (SSE 연결 유지) - 완료까지 대기
              await get().disconnectOpenViduSession()
              console.log('2. 이전 세션 해제 완료')

              // 추가 안전 대기 시간
              await new Promise((resolve) => setTimeout(resolve, 1000))
              console.log('3. 안전 대기 완료, 새 세션 연결 시작')

              // 새 아티스트 UUID를 sessionId에서 파싱하여 채팅 상대 갱신
              const url = new URL(payload.data)
              const sessionId = url.searchParams.get('sessionId') || ''
              console.log('재연결 시 sessionId:', sessionId)

              let nextArtistUuid: string | null = null

              // 다양한 sessionId 형식 처리
              if (sessionId.startsWith('video_session-')) {
                const parts = sessionId.split('-')
                if (parts.length >= 6) {
                  nextArtistUuid = parts.slice(2).join('-')
                }
              } else if (sessionId.startsWith('artist_session-')) {
                const parts = sessionId.split('-')
                if (parts.length >= 6) {
                  nextArtistUuid = parts.slice(2).join('-')
                }
              } else {
                const uuidRegex =
                  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
                if (uuidRegex.test(sessionId)) {
                  nextArtistUuid = sessionId
                }
              }

              if (nextArtistUuid) {
                // 🆕 UUID 형식 검증
                const uuidRegex =
                  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
                if (uuidRegex.test(nextArtistUuid)) {
                  // 🆕 세션 스토리지 초기화 후 새로운 UUID 저장
                  sessionStorage.removeItem('currentArtistUuid')
                  sessionStorage.setItem('currentArtistUuid', nextArtistUuid)
                  setChatPeerUuid(nextArtistUuid)
                  console.log('다음 아티스트 UUID 설정:', nextArtistUuid)
                } else {
                  console.warn(
                    '유효하지 않은 다음 아티스트 UUID:',
                    nextArtistUuid,
                  )
                  throw new Error('유효하지 않은 아티스트 UUID입니다.')
                }
              } else {
                console.warn('재연결 시 artistUuid 추출 실패:', sessionId)
                throw new Error('아티스트 UUID를 추출할 수 없습니다.')
              }

              // 새 세션 연결
              await connectToVideoRoom(eventId, payload.data)
              console.log('4. 새 세션 연결 완료')
            } catch (e) {
              console.error('세션 전환 실패:', e)
              // 에러 발생 시 세션 스토리지 정리
              sessionStorage.removeItem('currentArtistUuid')
            } finally {
              // 🆕 전환 완료 표시 (성공/실패 무관)
              get().setIsSessionTransitioning(false)
            }
          }

          // 비동기 함수 실행
          switchToNextArtist()
        } catch (error) {
          console.error('영상통화에서 토큰 파싱 오류:', error)
        }
      })

      // 대기 순서 업데이트
      sseManager.addEventListener('QUEUE_UPDATE', (event) => {
        try {
          const payload = JSON.parse(event.data)
          console.log('영상통화에서 대기 순서 업데이트:', payload.position)
          setQueuePosition(payload.position)
        } catch (error) {
          console.error('영상통화에서 대기순서 파싱 오류:', error)
        }
      })

      // 내 차례 알림
      sseManager.addEventListener('YOUR_TURN', (_event) => {
        console.log('영상통화에서 내 차례 알림!')
        setIsMyTurn(true)
      })

      // 🆕 모든 영통팬싸 종료 알림
      sseManager.addEventListener('CALL_END', async (event) => {
        try {
          const payload = JSON.parse(event.data) // {"type":"CALL_END"}
          console.log('모든 영통팬싸 종료:', payload.type)

          // 아티스트에게 종료 signal 전송
          try {
            await openViduService.sendSignal('event-ended', 'true')
            console.log('아티스트에게 종료 signal 전송 완료')
          } catch (signalError) {
            console.error('종료 signal 전송 실패:', signalError)
          }

          // // OpenVidu 세션만 정리 (SSE 연결 유지) - 완료까지 대기
          // await get().disconnectOpenViduSession()

          // 잠시 대기 후 세션 정리 (signal이 전송될 시간 확보)
          setTimeout(async () => {
            // OpenVidu 세션만 정리 (SSE 연결 유지) - 완료까지 대기
            await get().disconnectOpenViduSession()

            // 아카이브 페이지로 이동
            console.log('아카이브 페이지로 이동')
            window.location.href = '/archive'
          }, 500)

          // // 아카이브 페이지로 이동
          // console.log('아카이브 페이지로 이동')
          // window.location.href = '/archive'
        } catch (error) {
          console.error('CALL_END 파싱 오류:', error)
        }
      })
    }

    if (user.role === 'MANAGER') {
      // 방 상태 업데이트
      sseManager.addEventListener('ROOM_STATUS', (event) => {
        try {
          const data = JSON.parse(event.data)
          console.log('영상통화에서 방 상태 업데이트:', data)
          setRoomStatus(data)
          setFanList(data.waitingFans || [])
        } catch (error) {
          console.error('영상통화에서 방 상태 파싱 오류:', error)
        }
      })

      // 새 팬 입장
      sseManager.addEventListener('FAN_JOINED', (event) => {
        try {
          const newFan = JSON.parse(event.data)
          console.log('영상통화에서 새 팬 입장:', newFan)
          const { fanList } = get()
          setFanList([...fanList, newFan])
        } catch (error) {
          console.error('영상통화에서 팬 입장 파싱 오류:', error)
        }
      })
    }

    if (user.role === 'ARTIST') {
      // 아티스트용 이벤트 리스너
      sseManager.addEventListener('SESSION_CONTROL', (event) => {
        try {
          const control = JSON.parse(event.data)
          console.log('영상통화에서 세션 제어 이벤트:', control)
          // 아티스트 세션 제어 로직 추가
        } catch (error) {
          console.error('영상통화에서 세션 제어 파싱 오류:', error)
        }
      })

      // EVENT_END는 ArtistVideoRoomStore에서 처리 (아티스트는 ArtistVideoRoomPage 사용)
    }
  },

  // OpenVidu 영상통화 연결 (SSE 연결 포함) 🆕
  connectToVideoRoom: async (eventId: string, providedToken?: string) => {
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
      console.log('팬 영상통화 연결 시작, eventId:', eventId)

      // 🆕 세션 시작 시 기존 UUID 검증 및 초기화
      const validateAndClearArtistUuid = () => {
        const existingUuid = sessionStorage.getItem('currentArtistUuid')
        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

        if (existingUuid && !uuidRegex.test(existingUuid)) {
          console.warn(
            '유효하지 않은 기존 artistUuid 발견, 제거:',
            existingUuid,
          )
          sessionStorage.removeItem('currentArtistUuid')
          return null
        }
        return existingUuid
      }

      // 기존 UUID 검증
      validateAndClearArtistUuid()

      let tokenToUse: string
      let sessionIdToUse: string
      let extractedArtistUuid: string | null = null

      if (providedToken) {
        console.log(
          'SSE로 받은 토큰 사용:',
          providedToken.substring(0, 20) + '...',
        )

        // 🆕 토큰 재사용 검증
        const previousToken = sessionStorage.getItem('lastUsedToken')
        if (providedToken === previousToken) {
          console.warn(
            '동일한 토큰 재사용 감지:',
            providedToken.substring(0, 20) + '...',
          )
          // 기존 토큰 정리
          sessionStorage.removeItem('lastUsedToken')
          throw new Error(
            '토큰 재사용이 감지되었습니다. 새로운 토큰을 요청해주세요.',
          )
        }

        // 새 토큰 저장
        sessionStorage.setItem('lastUsedToken', providedToken)
        console.log('새 토큰 저장 완료')

        if (providedToken.startsWith('wss://')) {
          // 전체 WebSocket URL을 그대로 토큰으로 사용
          console.log('전체 WebSocket URL을 토큰으로 사용')
          tokenToUse = providedToken
          sessionIdToUse = `fan-session-${eventId}` // 이건 사실상 사용되지 않음

          // sessionId에서 artistUuid 추출
          try {
            const url = new URL(providedToken)
            const sessionId = url.searchParams.get('sessionId') || ''
            console.log('추출할 sessionId:', sessionId)
            console.log('전체 URL:', providedToken)

            // 다양한 sessionId 형식 처리
            // 형식 1: video_session-1-44444444-4444-4444-4444-444444444444
            if (sessionId.startsWith('video_session-')) {
              const parts = sessionId.split('-')
              if (parts.length >= 6) {
                extractedArtistUuid = parts.slice(2).join('-')
              }
            }
            // 형식 2: artist_session-44444444-4444-4444-4444-444444444444
            else if (sessionId.startsWith('artist_session-')) {
              const parts = sessionId.split('-')
              if (parts.length >= 6) {
                extractedArtistUuid = parts.slice(2).join('-')
              }
            }
            // 형식 3: 직접 UUID가 sessionId인 경우
            else {
              const uuidRegex =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
              if (uuidRegex.test(sessionId)) {
                extractedArtistUuid = sessionId
              }
            }

            if (extractedArtistUuid) {
              console.log('추출된 artistUuid:', extractedArtistUuid)

              // UUID 형식 검증
              const uuidRegex =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
              if (uuidRegex.test(extractedArtistUuid)) {
                // 🆕 세션 스토리지 초기화 후 새로운 UUID 저장
                sessionStorage.removeItem('currentArtistUuid')
                sessionStorage.setItem('currentArtistUuid', extractedArtistUuid)
                // 채팅 상대도 즉시 설정
                setChatPeerUuid(extractedArtistUuid)
                console.log('artistUuid 설정 완료:', extractedArtistUuid)
              } else {
                console.warn(
                  '추출된 artistUuid가 유효한 UUID 형식이 아닙니다:',
                  extractedArtistUuid,
                )
                extractedArtistUuid = null
              }
            } else {
              console.warn(
                'sessionId에서 artistUuid를 추출할 수 없습니다:',
                sessionId,
              )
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

        // sessionStorage에서 artistUuid 가져오기 (SSE 토큰에서 추출한 것)
        const artistUuid = sessionStorage.getItem('currentArtistUuid')

        // UUID 형식 검증
        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        if (!artistUuid || !uuidRegex.test(artistUuid)) {
          console.warn('유효하지 않은 artistUuid:', artistUuid)
          // 잘못된 UUID 제거
          sessionStorage.removeItem('currentArtistUuid')
          throw new Error(
            '유효한 아티스트 UUID가 설정되지 않았습니다. 대기실에서 다시 접속해주세요.',
          )
        }

        extractedArtistUuid = artistUuid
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
        sessionIdToUse = tokenResponse.result.token
        // 채팅 상대 설정 (팬 → 아티스트)
        setChatPeerUuid(artistUuid)
      }

      // 🆕 artistUuid가 설정되지 않은 경우 에러 처리
      if (!extractedArtistUuid) {
        throw new Error(
          '아티스트 UUID를 추출할 수 없습니다. SSE 토큰을 확인해주세요.',
        )
      }

      // 2. OpenVidu 연결 (재시도 로직 포함)
      console.log('OpenVidu 연결 시작, sessionId:', sessionIdToUse)

      const connectWithRetry = async (retries = 3) => {
        for (let i = 0; i < retries; i++) {
          try {
            console.log(`OpenVidu 연결 시도 ${i + 1}/${retries}`)
            const result = await openViduService.connect({
              token: tokenToUse,
              sessionId: sessionIdToUse,
            })
            console.log(`OpenVidu 연결 성공 (시도 ${i + 1}번째)`)
            return result
          } catch (error) {
            console.error(`연결 시도 ${i + 1} 실패:`, error)

            // 마지막 시도가 아니면 재시도
            if (i < retries - 1) {
              const waitTime = 1000 * Math.pow(2, i) // 지수 백오프: 1초, 2초, 4초
              console.log(`${waitTime}ms 후 재시도...`)
              await new Promise((resolve) => setTimeout(resolve, waitTime))
            } else {
              // 모든 시도 실패 시 에러 throw
              throw error
            }
          }
        }
      }

      const result = await connectWithRetry()
      if (!result) {
        throw new Error('연결 실패')
      }
      const { session, publisher } = result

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

      // 6. SSE 연결 시작 (OpenVidu 연결 성공 후) 🆕
      connectToSSE(eventId)
      // 6-1. 다음 아티스트 전환 시 채팅 상대 초기화 준비
      // 다음 아티스트 토큰 수신 시 connectToSSE 내부에서 disconnectFromVideoRoom 후 재연결
      // 재연결 경로에서 sessionId 파싱 또는 API로 받은 artistUuid로 setChatPeerUuid를 갱신함

      // 7. 아티스트인 경우 종료 signal 리스너 등록
      if (useAuthStore.getState().user?.role === 'ARTIST' && session) {
        session.on('signal:event-ended', async (event: any) => {
          console.log('아티스트 - 종료 signal 수신:', event)

          // 전체 세션 정리 (비동기 대기)
          await get().disconnectFromVideoRoom()

          // 홈페이지로 이동
          console.log('홈페이지로 이동')
          window.location.href = '/'
        })
        console.log('아티스트 종료 signal 리스너 등록 완료')
      }

      // 7. SSE를 통한 EVENT_END 처리로 변경됨 (signal 방식 제거)

      console.log('팬 영상통화 및 SSE 연결 완료')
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
      setChatPeerUuid(null)

      // 🆕 토큰 정리 (재사용 방지)
      sessionStorage.removeItem('lastUsedToken')
      sessionStorage.removeItem('currentArtistUuid')
    } finally {
      setIsConnecting(false)
    }
  },

  // 카메라 토글 (OpenVidu 기반)
  toggleCamera: async () => {
    const { camOn, publisher, setCamOn, isSessionTransitioning, isConnecting } =
      get()

    // 🆕 세션 전환 중이거나 연결 중일 때 토글 방지
    if (isSessionTransitioning) {
      console.warn('세션 전환 중 - 카메라 토글 무시')
      return
    }

    if (isConnecting) {
      console.warn('연결 중 - 카메라 토글 무시')
      return
    }

    if (publisher) {
      try {
        // OpenVidu 퍼블리셔를 통한 카메라 토글
        openViduService.toggleCamera()
        setCamOn(!camOn)
        console.log('팬 OpenVidu 카메라 토글:', !camOn)
      } catch (error) {
        console.error('카메라 토글 실패:', error)
      }
    } else {
      console.warn('퍼블리셔가 없어 카메라를 토글할 수 없습니다')
    }
  },

  // 마이크 토글 (OpenVidu 기반)
  toggleMicrophone: () => {
    const { micOn, publisher, setMicOn, isSessionTransitioning, isConnecting } =
      get()

    // 🆕 세션 전환 중이거나 연결 중일 때 토글 방지
    if (isSessionTransitioning) {
      console.warn('세션 전환 중 - 마이크 토글 무시')
      return
    }

    if (isConnecting) {
      console.warn('연결 중 - 마이크 토글 무시')
      return
    }

    if (publisher) {
      try {
        // OpenVidu 퍼블리셔를 통한 마이크 토글
        openViduService.toggleMicrophone()
        setMicOn(!micOn)
        console.log('팬 OpenVidu 마이크 토글:', !micOn)
      } catch (error) {
        console.error('마이크 토글 실패:', error)
      }
    } else {
      console.warn('퍼블리셔가 없어 마이크를 토글할 수 없습니다')
    }
  },

  // OpenVidu 세션만 해제 (비동기 버전)
  disconnectOpenViduSession: async () => {
    const {
      setSession,
      setPublisher,
      setStream,
      setCamOn,
      setMicOn,
      setConnectionError,
    } = get()

    try {
      // OpenVidu 연결만 해제 (비동기 대기)
      await openViduService.disconnectAsync()

      // 세션 스토리지 정리
      sessionStorage.removeItem('currentArtistUuid')

      // OpenVidu 관련 상태만 초기화
      setSession(null)
      setPublisher(null)
      setStream(null)
      setCamOn(false)
      setMicOn(false)
      setConnectionError(null)
      set({ chatPeerUuid: null })

      console.log('[VideoRoom] OpenVidu 세션 해제 완료 (SSE 연결 유지)')
    } catch (error) {
      console.error('[VideoRoom] OpenVidu 세션 해제 중 오류:', error)
    }
  },

  // 전체 연결 해제 (SSE 포함)
  disconnectFromVideoRoom: async () => {
    const { disconnectOpenViduSession } = get()

    try {
      // OpenVidu 세션 해제 (비동기 대기)
      await disconnectOpenViduSession()

      // SSE 연결도 해제 (CALL_END 또는 브라우저 종료 시에만 사용)
      useSSEStore.getState().disconnect()

      console.log('[VideoRoom] 전체 연결 해제 완료')
    } catch (error) {
      console.error('[VideoRoom] 전체 연결 해제 중 오류:', error)
    }
  },

  // 포토 모드 리셋
  resetPhotoMode: () =>
    set({
      photoModeOpen: false,
      currentPhotoIndex: 1,
    }),
}))

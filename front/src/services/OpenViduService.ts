// src/services/OpenViduService.ts
import {
  OpenVidu,
  Session,
  Publisher,
  StreamEvent,
  ConnectionEvent,
} from 'openvidu-browser'

export interface OpenViduConfig {
  token: string
  sessionId?: string
  serverUrl?: string // 🆕 서버 주소 추가
}

export class OpenViduService {
  private OV: OpenVidu
  private session: Session | null = null
  private publisher: Publisher | null = null

  constructor() {
    this.OV = new OpenVidu()
    
    // 🆕 자동 재연결 비활성화 (Race Condition 방지)
    this.OV.enableProdMode()
    // 재연결 시도 비활성화
    this.OV.setAdvancedConfiguration({
      iceConnectionDisconnectedExceptionTimeout: 0, // 재연결 시도 안함
      // reconnectionTimeoutMs: 0, // 재연결 타임아웃 비활성화 - 지원되지 않는 속성
    })
  }

  /**
   * OpenVidu 세션 연결
   */
  async connect(
    config: OpenViduConfig,
  ): Promise<{ session: Session; publisher: Publisher }> {
    try {
      console.log('OpenVidu 연결 시작:', config)
      console.log('받은 토큰:', config.token)

      // 세션 생성
      this.session = this.OV.initSession()

      // 이벤트 리스너 등록
      this.setupEventListeners()

      // 🆕 토큰으로 연결 (OpenVidu는 토큰에 포함된 서버 정보를 자동으로 사용)
      await this.session.connect(config.token)
      console.log('OpenVidu 세션 연결 성공')

      // 퍼블리셔 생성 (카메라/마이크)
      this.publisher = await this.OV.initPublisherAsync(undefined, {
        audioSource: undefined,
        videoSource: undefined,
        publishAudio: true,
        publishVideo: true,
        resolution: '640x480',
        frameRate: 30,
        insertMode: 'APPEND',
        mirror: true,
      })

      console.log('OpenVidu 퍼블리셔 생성 성공')

      // 세션에 퍼블리셔 발행
      console.log(
        '퍼블리셔 발행 시작 - session:',
        !!this.session,
        'publisher:',
        !!this.publisher,
      )
      if (this.session && this.publisher) {
        await this.session.publish(this.publisher)
        console.log('OpenVidu 퍼블리셔 발행 성공')
      } else {
        throw new Error(
          `발행 실패 - session: ${!!this.session}, publisher: ${!!this.publisher}`,
        )
      }

      return {
        session: this.session,
        publisher: this.publisher,
      }
    } catch (error) {
      console.error('OpenVidu 연결 실패:', error)

      // 🆕 실패 시 세션 정리
      if (this.session) {
        try {
          this.session.disconnect()
        } catch (cleanupError) {
          console.warn('세션 정리 중 오류:', cleanupError)
        }
      }
      this.session = null
      this.publisher = null

      throw error
    }
  }

  /**
   * 카메라 토글
   */
  toggleCamera(): void {
    if (this.publisher) {
      const currentState = this.publisher.stream.videoActive
      this.publisher.publishVideo(!currentState)
      console.log('카메라 토글:', !currentState)
    }
  }

  /**
   * 마이크 토글
   */
  toggleMicrophone(): void {
    if (this.publisher) {
      const currentState = this.publisher.stream.audioActive
      this.publisher.publishAudio(!currentState)
      console.log('마이크 토글:', !currentState)
    }
  }

  /**
   * 연결 해제
   */
  disconnect(): void {
    console.log('🔴 disconnect 메서드 호출됨 - 호출 스택:', new Error().stack)
    try {
      if (this.session) {
        this.session.disconnect()
        console.log('OpenVidu 세션 연결 해제')
      }
    } catch (error) {
      console.error('OpenVidu 연결 해제 중 오류:', error)
    } finally {
      this.session = null
      this.publisher = null
    }
  }

  /**
   * 비동기 연결 해제 - 실제 세션 해제 완료까지 대기
   */
  async disconnectAsync(): Promise<void> {
    return new Promise((resolve) => {
      console.log('🔴 비동기 disconnect 시작')
      
      if (!this.session) {
        console.log('세션이 없어 즉시 완료')
        resolve()
        return
      }

      // sessionDisconnected 이벤트 리스너 등록
      const handleDisconnect = () => {
        console.log('세션 정리 완료')
        this.session = null
        this.publisher = null
        resolve()
      }

      this.session.once('sessionDisconnected', handleDisconnect)
      
      try {
        this.session.disconnect()
        console.log('OpenVidu 세션 비동기 연결 해제 시작')
      } catch (error) {
        console.error('세션 해제 중 오류:', error)
        this.session = null
        this.publisher = null
        resolve() // 에러가 발생해도 resolve
      }

      // 5초 타임아웃 설정
      setTimeout(() => {
        console.warn('세션 해제 타임아웃 - 강제 완료')
        this.session = null
        this.publisher = null
        resolve()
      }, 5000)
    })
  }

  /**
   * 현재 퍼블리셔 반환
   */
  getPublisher(): Publisher | null {
    return this.publisher
  }

  /**
   * 현재 세션 반환
   */
  getSession(): Session | null {
    return this.session
  }

  /**
   * 시그널 전송
   */
  async sendSignal(type: string, data?: string): Promise<void> {
    if (!this.session) {
      console.error('세션이 없어 시그널을 전송할 수 없습니다')
      return
    }

    try {
      await this.session.signal({
        type,
        data,
      })
      console.log('시그널 전송 성공:', type, data)
    } catch (error) {
      console.error('시그널 전송 실패:', error)
      throw error
    }
  }

  /**
   * 이벤트 리스너 설정
   */
  private setupEventListeners(): void {
    if (!this.session) return

    // 새로운 스트림이 생성될 때 (다른 참가자가 들어올 때)
    this.session.on('streamCreated', (event: StreamEvent) => {
      console.log('OpenViduService - 새로운 스트림 생성됨:', event.stream)
      console.log('OpenViduService - 스트림 정보:', {
        connectionId: event.stream.connection.connectionId,
        hasAudio: event.stream.hasAudio,
        hasVideo: event.stream.hasVideo,
        streamId: event.stream.streamId
      })
      
      // 자동으로 원격 스트림 구독 (컴포넌트에서 처리하도록 변경)
      // 컴포넌트가 직접 subscribe를 호출하도록 함
    })

    // 스트림이 삭제될 때 (다른 참가자가 나갈 때)
    this.session.on('streamDestroyed', (event: StreamEvent) => {
      console.log('OpenViduService - 스트림 삭제됨:', event.stream)
    })

    // 새로운 연결이 생성될 때
    this.session.on('connectionCreated', (event: ConnectionEvent) => {
      console.log('새로운 연결 생성됨:', event.connection)
    })

    // 연결이 끊어질 때
    this.session.on('connectionDestroyed', (event: ConnectionEvent) => {
      console.log('연결 끊어짐:', event.connection)
    })

    // 세션 연결 해제
    this.session.on('sessionDisconnected', (event) => {
      console.log('세션 연결 해제됨:', event)
    })

    // 예외 발생
    this.session.on('exception', (exception) => {
      console.error('OpenVidu 예외 발생:', exception)
    })
  }
}

// 싱글톤 인스턴스 생성
export const openViduService = new OpenViduService()

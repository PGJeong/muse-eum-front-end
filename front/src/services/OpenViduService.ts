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
}

export class OpenViduService {
  private OV: OpenVidu
  private session: Session | null = null
  private publisher: Publisher | null = null

  constructor() {
    this.OV = new OpenVidu()
  }

  /**
   * OpenVidu 세션 연결
   */
  async connect(
    config: OpenViduConfig,
  ): Promise<{ session: Session; publisher: Publisher }> {
    try {
      console.log('OpenVidu 연결 시작:', config)

      // 세션 생성
      this.session = this.OV.initSession()

      // 이벤트 리스너 등록
      this.setupEventListeners()

      // 세션 연결
      await this.session.connect(config.token)
      console.log('OpenVidu 세션 연결 성공')

      // 퍼블리셔 생성 (카메라/마이크)
      this.publisher = await this.OV.initPublisherAsync(undefined, {
        audioSource: undefined, // 기본 마이크
        videoSource: undefined, // 기본 카메라
        publishAudio: true,
        publishVideo: true,
        resolution: '640x480',
        frameRate: 30,
        insertMode: 'APPEND',
        mirror: true, // 셀프카메라처럼 좌우 반전
      })

      console.log('OpenVidu 퍼블리셔 생성 성공')

      // 세션에 퍼블리셔 발행
      await this.session.publish(this.publisher)
      console.log('OpenVidu 퍼블리셔 발행 성공')

      return {
        session: this.session,
        publisher: this.publisher,
      }
    } catch (error) {
      console.error('OpenVidu 연결 실패:', error)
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
   * 이벤트 리스너 설정
   */
  private setupEventListeners(): void {
    if (!this.session) return

    // 새로운 스트림이 생성될 때 (다른 참가자가 들어올 때)
    this.session.on('streamCreated', (event: StreamEvent) => {
      console.log('새로운 스트림 생성됨:', event.stream)
      // 필요시 구독 로직 추가
      // const subscriber = this.session!.subscribe(event.stream, targetElement)
    })

    // 스트림이 삭제될 때 (다른 참가자가 나갈 때)
    this.session.on('streamDestroyed', (event: StreamEvent) => {
      console.log('스트림 삭제됨:', event.stream)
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

// utils/sseManager.ts - 네이티브 EventSource 기반 구현
import type { ConnectionStatus } from '@/types/common'

class SSEManager {
  private eventSource: EventSource | null = null
  private eventId: number | null = null
  private listeners: Map<string, (event: MessageEvent) => void> = new Map()
  private connectionStatus: ConnectionStatus = 'disconnected'
  private lastError: Error | null = null

  connect(eventId: number): Promise<void> {
    return new Promise((resolve, reject) => {
      // 멱등성 체크: 이미 같은 eventId로 연결되어 있으면 즉시 resolve
      if (this.eventSource && this.eventId === eventId && this.connectionStatus === 'connected') {
        console.log(`이미 이벤트 ${eventId}에 연결되어 있음`)
        resolve()
        return
      }
      
      // 연결 중이면 기다리지 않고 즉시 resolve (중복 연결 시도 방지)
      if (this.connectionStatus === 'connecting') {
        console.log('이미 연결 시도 중임')
        resolve()
        return
      }

      // 다른 eventId로 연결되어 있거나 에러 상태면 기존 연결 해제
      if (this.eventSource) {
        console.log(`기존 연결 해제 (현재: ${this.eventId}, 새로운: ${eventId})`)
        this.disconnect()
      }

      this.eventId = eventId
      this.connectionStatus = 'connecting'

      const token = localStorage.getItem('accessToken')
      if (!token) {
        console.error('No access token found')
        this.connectionStatus = 'error'
        reject(new Error('No access token'))
        return
      }

      console.log(
        `SSE EventSource 연결 시작: /api/v1/sse/subscribe/events/${eventId}`,
      )

      // 토큰을 쿼리 파라미터로 전송
      const url = `https://i13e204.p.ssafy.io/api/v1/sse/subscribe/events/${eventId}?token=${token}`
      // const url = `https://museeum-test-server-20250810.loca.lt/api/v1/sse/subscribe/events/${eventId}?token=${token}`
      
      // 네이티브 EventSource 사용 (헤더 설정 불필요)
      this.eventSource = new EventSource(url)

      // 🆕 연결 성공 처리
      this.eventSource.onopen = (_event) => {
        console.log('SSE EventSource 연결 성공')
        this.connectionStatus = 'connected'
        this.lastError = null
        resolve()
      }

      // 🆕 기본 메시지 수신
      this.eventSource.onmessage = (event) => {
        console.log('SSE 기본 메시지 수신:', event.data)
        this.handleSSEData('message', event.data)
      }

      // 🆕 에러 처리 (재연결 없음)
      this.eventSource.onerror = (error) => {
        console.error('SSE EventSource 연결 오류:', error)
        this.lastError = new Error('SSE Connection Error')
        this.connectionStatus = 'error'

        console.log('SSE 연결 실패 - 재연결하지 않음 (백엔드에서 처리)')

        // 첫 연결 시도 중 실패한 경우만 reject
        reject(error)
      }
    })
  }

  private handleSSEData(eventType: string, data: string): void {
    // 기본 메시지 로깅
    console.log('SSE 데이터 수신:', {
      event: eventType,
      data,
    })

    // 연결 확인 이벤트
    if (eventType === 'SSE connected' || data.includes('subscribe event')) {
      console.log('SSE 구독 완료:', data)
      return
    }

    // 등록된 리스너들에게 이벤트 전달
    if (this.listeners.has(eventType)) {
      const handler = this.listeners.get(eventType)!
      const messageEvent = new MessageEvent(eventType, {
        data: data,
        origin: window.location.origin,
      })
      handler(messageEvent)
    }
  }

  disconnect(): void {
    console.log('🔴 SSE EventSource 연결 해제')
    console.trace() // 🆕 호출 스택 추가

    if (this.eventSource) {
      console.log('🔴 EventSource close() 실행')
      this.eventSource.close()
      this.eventSource = null
    }

    this.connectionStatus = 'disconnected'
    this.listeners.clear()
    this.eventId = null
    this.lastError = null
  }

  // 🆕 EventSource 방식의 이벤트 리스너 등록
  addEventListener(
    eventType: string,
    handler: (event: MessageEvent) => void,
  ): void {
    this.listeners.set(eventType, handler)

    // EventSource에 실제 이벤트 리스너 등록
    if (this.eventSource) {
      this.eventSource.addEventListener(eventType, (event: any) => {
        console.log(`SSE 이벤트 수신 [${eventType}]:`, event.data)
        this.handleSSEData(eventType, event.data)
      })
    }

    console.log(`SSE 이벤트 리스너 등록: ${eventType}`)
  }

  removeEventListener(eventType: string): void {
    if (this.listeners.has(eventType)) {
      this.listeners.delete(eventType)
      console.log(`SSE 이벤트 리스너 제거: ${eventType}`)
    }
  }

  getConnectionStatus(): ConnectionStatus {
    return this.connectionStatus
  }

  getCurrentEventId(): number | null {
    return this.eventId
  }

  isConnected(): boolean {
    return this.connectionStatus === 'connected' && this.eventSource !== null
  }

  getRegisteredEvents(): string[] {
    return Array.from(this.listeners.keys())
  }

  setConnectionStatus(status: ConnectionStatus): void {
    this.connectionStatus = status
  }

  removeAllEventListeners(): void {
    this.listeners.clear()
    console.log('모든 SSE 이벤트 리스너 제거됨')
  }

  debug(): void {
    console.log('=== SSE Manager Debug (EventSource) ===')
    console.log('Event ID:', this.eventId)
    console.log('Connection Status:', this.connectionStatus)
    console.log('Has EventSource:', !!this.eventSource)
    console.log('EventSource ReadyState:', this.eventSource?.readyState)
    console.log('Registered Events:', this.getRegisteredEvents())
    console.log('Last Error:', this.lastError)
    console.log('=====================================')
  }
}

// 싱글톤 인스턴스 생성 및 내보내기
export const sseManager = new SSEManager()

// 개발 환경에서 디버깅을 위해 window 객체에 추가
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  ;(window as any).sseManager = sseManager
}

// utils/sseManager.ts - 완전히 새로운 fetch 기반 구현
import type { ConnectionStatus } from '../types/sse'

class SSEManager {
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null
  private controller: AbortController | null = null
  private eventId: number | null = null
  private listeners: Map<string, (event: MessageEvent) => void> = new Map()
  private connectionStatus: ConnectionStatus = 'disconnected'
  private reconnectAttempts: number = 0
  private maxReconnectAttempts: number = 5
  private reconnectDelay: number = 3000

  connect(eventId: number): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.reader) {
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
        `SSE fetch 연결 시작: /api/v1/sse/subscribe/events/${eventId}`,
      )

      this.controller = new AbortController()

      fetch(`/api/v1/sse/subscribe/events/${eventId}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
        signal: this.controller.signal,
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`)
          }

          console.log('SSE fetch 연결 성공')
          this.connectionStatus = 'connected'
          this.reconnectAttempts = 0
          resolve()

          if (!response.body) {
            throw new Error('Response body is null')
          }

          this.reader = response.body.getReader()
          this.readStream()
        })
        .catch((error) => {
          console.error('SSE fetch 연결 실패:', error)
          this.connectionStatus = 'error'
          reject(error)
          this.attemptReconnect()
        })
    })
  }

  private async readStream(): Promise<void> {
    if (!this.reader) return

    const decoder = new TextDecoder()
    let buffer = ''

    try {
      while (true) {
        const { done, value } = await this.reader.read()

        if (done) {
          console.log('SSE 스트림 종료')
          this.connectionStatus = 'disconnected'
          this.attemptReconnect()
          break
        }

        // 새로운 데이터를 버퍼에 추가
        buffer += decoder.decode(value, { stream: true })

        // 완전한 메시지들을 처리
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' // 마지막 불완전한 라인은 버퍼에 보관

        for (const line of lines) {
          this.processSSELine(line)
        }
      }
    } catch (error) {
      console.error('SSE 스트림 읽기 오류:', error)
      this.connectionStatus = 'error'
      this.attemptReconnect()
    }
  }

  private processSSELine(line: string): void {
    const trimmedLine = line.trim()

    if (trimmedLine === '') {
      // 빈 라인은 이벤트 구분자
      return
    }

    if (trimmedLine.startsWith('event:')) {
      this.currentEventType = trimmedLine.substring(6).trim()
    } else if (trimmedLine.startsWith('data:')) {
      const data = trimmedLine.substring(5).trim()
      this.handleSSEData(data)
    } else if (trimmedLine.startsWith('id:')) {
      this.currentEventId = trimmedLine.substring(3).trim()
    }
  }

  private currentEventType: string = ''
  private currentEventId: string = ''

  private handleSSEData(data: string): void {
    // 기본 메시지 로깅
    console.log('SSE 데이터 수신:', {
      event: this.currentEventType,
      id: this.currentEventId,
      data,
    })

    // 연결 확인 이벤트
    if (
      this.currentEventType === 'SSE connected' ||
      data.includes('subscribe event')
    ) {
      console.log('SSE 구독 완료:', data)
      return
    }

    // 등록된 리스너들에게 이벤트 전달
    if (this.currentEventType && this.listeners.has(this.currentEventType)) {
      const handler = this.listeners.get(this.currentEventType)!
      const messageEvent = new MessageEvent(this.currentEventType, {
        data: data,
        origin: window.location.origin,
      })
      handler(messageEvent)
    }

    // 기본 메시지 이벤트도 처리
    if (!this.currentEventType && this.listeners.has('message')) {
      const handler = this.listeners.get('message')!
      const messageEvent = new MessageEvent('message', {
        data: data,
        origin: window.location.origin,
      })
      handler(messageEvent)
    }

    // 이벤트 타입 초기화
    this.currentEventType = ''
    this.currentEventId = ''
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('최대 재연결 시도 횟수 초과')
      this.connectionStatus = 'error'
      return
    }

    this.reconnectAttempts++
    console.log(
      `SSE 재연결 시도 ${this.reconnectAttempts}/${this.maxReconnectAttempts} (${this.reconnectDelay}ms 후)`,
    )

    setTimeout(() => {
      if (this.eventId !== null) {
        this.connect(this.eventId).catch((error) => {
          console.error('재연결 실패:', error)
        })
      }
    }, this.reconnectDelay)
  }

  disconnect(): void {
    console.log('SSE fetch 연결 해제')

    if (this.controller) {
      this.controller.abort()
      this.controller = null
    }

    if (this.reader) {
      this.reader.cancel()
      this.reader = null
    }

    this.connectionStatus = 'disconnected'
    this.listeners.clear()
    this.eventId = null
    this.reconnectAttempts = 0
  }

  addEventListener(
    eventType: string,
    handler: (event: MessageEvent) => void,
  ): void {
    this.listeners.set(eventType, handler)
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
    return this.connectionStatus === 'connected' && this.reader !== null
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
    console.log('=== SSE Manager Debug (Fetch) ===')
    console.log('Event ID:', this.eventId)
    console.log('Connection Status:', this.connectionStatus)
    console.log('Has Reader:', !!this.reader)
    console.log('Reconnect Attempts:', this.reconnectAttempts)
    console.log('Registered Events:', this.getRegisteredEvents())
    console.log('Controller Signal Aborted:', this.controller?.signal.aborted)
    console.log('===================================')
  }
}

// 싱글톤 인스턴스 생성 및 내보내기
export const sseManager = new SSEManager()

// 개발 환경에서 디버깅을 위해 window 객체에 추가
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  ;(window as any).sseManager = sseManager
}

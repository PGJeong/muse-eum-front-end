// hooks/useSSE.ts
import { useEffect, useRef, useState, useCallback } from 'react'
import { sseManager } from '../utils/sseManager'
import type { ConnectionStatus } from '@/types/common'

interface UseSSEReturn {
  connectionStatus: ConnectionStatus
  subscribe: (eventType: string, handler: (event: MessageEvent) => void) => void
  unsubscribe: (eventType: string) => void
}

export function useSSE(eventId?: number, token?: string): UseSSEReturn {
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>('disconnected')
  const listenersRef = useRef<Map<string, (event: MessageEvent) => void>>(
    new Map(),
  )

  const subscribe = useCallback(
    (eventType: string, handler: (event: MessageEvent) => void) => {
      listenersRef.current.set(eventType, handler)

      const eventListener: EventListener = (event) => {
        handler(event as MessageEvent)
      }

      sseManager.addEventListener(eventType, eventListener)
    },
    [],
  )

  const unsubscribe = useCallback((eventType: string) => {
    listenersRef.current.delete(eventType)
    sseManager.removeEventListener(eventType)
  }, [])

  useEffect(() => {
    if (!eventId || !token) return

    setConnectionStatus('connecting')

    sseManager.connect(eventId)
    
    // SSE Manager의 연결 상태 변경을 감지하는 방법이 필요
    // 임시로 연결 상태를 connected로 설정
    setConnectionStatus('connected')

    return () => {
      sseManager.disconnect()
      setConnectionStatus('disconnected')
    }
  }, [eventId, token])

  return { connectionStatus, subscribe, unsubscribe }
}

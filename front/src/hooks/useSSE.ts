// hooks/useSSE.ts
import { useEffect, useRef, useState, useCallback } from 'react'
import { sseManager } from '../utils/sseManager'
import type { ConnectionStatus } from '../types/sse'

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

    const eventSource = sseManager.connect(eventId, token)

    eventSource.onopen = () => setConnectionStatus('connected')
    eventSource.onerror = () => setConnectionStatus('error')

    return () => {
      sseManager.disconnect()
      setConnectionStatus('disconnected')
    }
  }, [eventId, token])

  return { connectionStatus, subscribe, unsubscribe }
}

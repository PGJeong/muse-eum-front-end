// hooks/useFanSSE.ts
import { useEffect, useState } from 'react'
import { useSSE } from './useSSE'
import { SseEventType } from '../types/sse'
import type { ConnectionStatus } from '@/types/common'

interface UseFanSSEReturn {
  connectionStatus: ConnectionStatus
  nextToken: string | null
  queuePosition: number | null
  isMyTurn: boolean
}

export function useFanSSE(eventId?: number, token?: string): UseFanSSEReturn {
  const { connectionStatus, subscribe, unsubscribe } = useSSE(eventId, token)
  const [nextToken, setNextToken] = useState<string | null>(null)
  const [queuePosition, setQueuePosition] = useState<number | null>(null)
  const [isMyTurn, setIsMyTurn] = useState(false)

  useEffect(() => {
    // 다음 아티스트 토큰 수신
    subscribe(SseEventType.NEXT_ARTIST_TOKEN, (event) => {
      try {
        const payload = JSON.parse(event.data)
        setNextToken(payload.data)
      } catch (error) {
        console.error('토큰 파싱 오류:', error)
      }
    })

    // 대기 순서 업데이트
    subscribe(SseEventType.QUEUE_UPDATE, (event) => {
      try {
        const payload = JSON.parse(event.data)
        setQueuePosition(payload.position)
      } catch (error) {
        console.error('대기순서 파싱 오류:', error)
      }
    })

    // 내 차례 알림
    subscribe(SseEventType.YOUR_TURN, (_event) => {
      setIsMyTurn(true)
    })

    return () => {
      unsubscribe(SseEventType.NEXT_ARTIST_TOKEN)
      unsubscribe(SseEventType.QUEUE_UPDATE)
      unsubscribe(SseEventType.YOUR_TURN)
    }
  }, [subscribe, unsubscribe])

  return { connectionStatus, nextToken, queuePosition, isMyTurn }
}

// hooks/useManagerSSE.ts
interface UseManagerSSEReturn {
  connectionStatus: ConnectionStatus
  roomStatus: any
  fanList: any[]
}

export function useManagerSSE(
  eventId?: number,
  token?: string,
): UseManagerSSEReturn {
  const { connectionStatus, subscribe, unsubscribe } = useSSE(eventId, token)
  const [roomStatus, setRoomStatus] = useState<any>(null)
  const [fanList, setFanList] = useState<any[]>([])

  useEffect(() => {
    subscribe(SseEventType.ROOM_STATUS, (event) => {
      try {
        const data = JSON.parse(event.data)
        setRoomStatus(data)
        setFanList(data.waitingFans || [])
      } catch (error) {
        console.error('방 상태 파싱 오류:', error)
      }
    })

    subscribe(SseEventType.FAN_JOINED, (event) => {
      try {
        const newFan = JSON.parse(event.data)
        setFanList((prev) => [...prev, newFan])
      } catch (error) {
        console.error('팬 입장 파싱 오류:', error)
      }
    })

    return () => {
      unsubscribe(SseEventType.ROOM_STATUS)
      unsubscribe(SseEventType.FAN_JOINED)
    }
  }, [subscribe, unsubscribe])

  return { connectionStatus, roomStatus, fanList }
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'
import type { IMessage, StompSubscription } from '@stomp/stompjs'
import { useAuthStore } from '@/store/useAuthStore'
import type { ChatMessage, ChatRoom, ChatParticipant } from '@/types/chat'

type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error'

interface UseStompChatReturn {
  status: ConnectionStatus
  error: string | null
  chats: ChatRoom[]
  selectedChatId: string | null
  setSelectedChatId: (id: string | null) => void
  upsertChatByPeerUuid: (peerUuid: string) => void
  sendTextMessage: (receiverUuid: string, body: string) => Promise<void>
}

// Helper: epoch(ms) -> ISO string
function epochMsToISOString(epochMs: number): string {
  try {
    return new Date(epochMs).toISOString()
  } catch {
    return new Date().toISOString()
  }
}

// Helper: 간단한 참가자 생성 (UUID만 있는 경우)
function buildParticipantFromUuid(uuid: string): ChatParticipant {
  return {
    id: uuid,
    name: uuid, // 이름 정보가 없으므로 우선 UUID 노출
    unreadCount: 0,
    isOnline: true,
    eventId: '',
    eventTitle: ''
  }
}

export function useStompChat(): UseStompChatReturn {
  const { token, user } = useAuthStore()
  const currentUserUuid = user?.uuid || ''

  const [status, setStatus] = useState<ConnectionStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [chats, setChats] = useState<ChatRoom[]>([])
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null)

  const clientRef = useRef<Client | null>(null)
  const subscriptionRef = useRef<StompSubscription | null>(null)
  const fallbackSubscriptionRef = useRef<StompSubscription | null>(null)
  const seenMessageIdsRef = useRef<Set<string>>(new Set())

  const wsUrl = useMemo(() => {
    if (!token) return null
    // 동일 출처 경로 사용: 프로토콜/호스트/포트는 현재 페이지를 따름 (HTTPS 강제 및 프록시/Nginx 경유)
    return `/ws-chat?token=${encodeURIComponent(token)}`
  }, [token])

  // ACK(읽음 처리) 전송 함수
  const sendAck = (recordId: string, retryCount = 0) => {
    if (!clientRef.current) {
      console.warn('ACK 전송 실패: STOMP 클라이언트가 없음')
      // 재시도 로직 (최대 3번)
      if (retryCount < 3) {
        console.log(`🔄 [ACK] 재시도 중... (${retryCount + 1}/3)`)
        setTimeout(() => {
          sendAck(recordId, retryCount + 1)
        }, 1000)
      }
      return
    }

    try {
      clientRef.current.publish({
        destination: '/pub/chat.ack',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ recordId })
      })
      
      console.log('✅ [ACK] 읽음 처리 전송됨:', { recordId })
    } catch (error) {
      console.error('❌ [ACK] 전송 실패:', error)
      // 재시도 로직 (최대 3번)
      if (retryCount < 3) {
        console.log(`🔄 [ACK] 재시도 중... (${retryCount + 1}/3)`)
        setTimeout(() => {
          sendAck(recordId, retryCount + 1)
        }, 1000)
      }
    }
  }

  // 메시지를 해당 peer 채팅방에 추가
  const appendMessageToPeer = (peerUuid: string, message: ChatMessage) => {
    setChats(prev => {
      const found = prev.find(c => c.id === peerUuid)
      if (!found) {
        const newRoom: ChatRoom = {
          id: peerUuid,
          participant: {
            ...buildParticipantFromUuid(peerUuid),
            lastMessage: message.content,
            lastMessageTime: message.timestamp,
            unreadCount: message.isFromManager ? 0 : 1 // 내가 보낸 메시지가 아니면 읽지 않은 메시지 수 증가
          },
          messages: [message],
          lastActivity: message.timestamp
        }
        return [newRoom, ...prev]
      }
      return prev.map(room =>
        room.id === peerUuid
          ? {
              ...room,
              messages: [...room.messages, message],
              lastActivity: message.timestamp,
              participant: {
                ...room.participant,
                lastMessage: message.content,
                lastMessageTime: message.timestamp,
                unreadCount: message.isFromManager 
                  ? room.participant.unreadCount 
                  : room.participant.unreadCount + 1 // 내가 보낸 메시지가 아니면 읽지 않은 메시지 수 증가
              }
            }
          : room
      )
    })
  }

  const handleIncomingMessage = (frame: IMessage) => {
    try {
      const raw = JSON.parse(frame.body) as any
      // 디버깅 로그
      if (import.meta.env.DEV) {
        console.log('[STOMP] 수신:', raw)
      }

      // 읽음 상태 업데이트 메시지 처리
      if (raw.type === 'READ_STATUS_UPDATE') {
        handleReadStatusUpdate(raw)
        return
      }

      const senderUuid: string = raw.senderUuid
      const receiverUuid: string = raw.receiverUuid
      // 현재 사용자와 무관한 메시지는 무시 (공용 큐 수신 대비)
      if (!currentUserUuid || (senderUuid !== currentUserUuid && receiverUuid !== currentUserUuid)) {
        if (import.meta.env.DEV) {
          console.log('[STOMP] 무시된 메시지(내 UUID와 무관):', { senderUuid, receiverUuid, currentUserUuid })
        }
        return
      }
      const isFromSelf = senderUuid === currentUserUuid
      const peerUuid = isFromSelf ? receiverUuid : senderUuid

      // sentAt(epoch ms) 또는 timestamp(ISO) 모두 대응
      const isoTimestamp: string = typeof raw.sentAt === 'number'
        ? epochMsToISOString(raw.sentAt)
        : typeof raw.timestamp === 'string'
          ? raw.timestamp
          : new Date().toISOString()

      const incomingId: string = (raw.messageId as string) || `${senderUuid}-${Date.now()}`

      // 중복 메시지 방지 (중복 구독 대비)
      if (seenMessageIdsRef.current.has(incomingId)) {
        return
      }
      seenMessageIdsRef.current.add(incomingId)

      const message: ChatMessage = {
        id: incomingId,
        senderId: senderUuid,
        senderName: isFromSelf ? '나' : peerUuid,
        content: raw.body as string,
        timestamp: isoTimestamp,
        isFromManager: user?.role === 'MANAGER' ? isFromSelf : false,
        isRead: isFromSelf // 내가 보낸 메시지는 읽음으로 처리, 받은 메시지는 읽지 않음으로 처리
      }

      // UI에 메시지 반영
      appendMessageToPeer(peerUuid, message)

      // 현재 선택된 방이 없으면 자동 선택
      setSelectedChatId(prev => (prev ? prev : peerUuid))

      // ACK 처리: 내가 받은 메시지이고 recordId가 있는 경우에만 ACK 전송
      if (!isFromSelf && raw.recordId) {
        console.log('📨 [메시지 수신] ACK 전송 준비:', { 
          recordId: raw.recordId, 
          messageId: incomingId,
          content: raw.body,
          connectionStatus: status,
          hasClient: !!clientRef.current
        })
        // UI 반영 후 ACK 전송 (약간의 지연을 두어 UI 업데이트 완료 보장)
        setTimeout(() => {
          sendAck(raw.recordId)
        }, 100)
      }
    } catch (e) {
      console.error('수신 메시지 파싱 실패:', e)
    }
  }

  // 읽음 상태 업데이트 처리 함수
  const handleReadStatusUpdate = (raw: any) => {
    const { messageId, isRead } = raw
    
    console.log('👁️ [읽음 상태 업데이트] 서버로부터 수신:', { messageId, isRead })
    
    setChats(prev => prev.map(room => {
      const updatedMessages = room.messages.map(msg => 
        msg.id === messageId 
          ? { ...msg, isRead: isRead }
          : msg
      )
      
      // 읽지 않은 메시지 수 재계산
      const unreadCount = updatedMessages.filter(msg => !msg.isRead && !msg.isFromManager).length
      
      return {
        ...room,
        messages: updatedMessages,
        participant: {
          ...room.participant,
          unreadCount
        }
      }
    }))

    console.log('✅ [읽음 상태 업데이트] UI 반영 완료:', { messageId, isRead })
  }

  // STOMP 연결 수립
  useEffect(() => {
    if (!wsUrl) return

    setStatus('connecting')
    setError(null)

    const socket = new SockJS(wsUrl)
    const client = new Client({
      webSocketFactory: () => socket as any,
      reconnectDelay: 5000,
      onConnect: () => {
        setStatus('connected')
        if (import.meta.env.DEV) {
          console.log('[STOMP] connected, 구독 시작')
        }
        // 개인 큐 구독 (우선)
        subscriptionRef.current = client.subscribe('/user/queue/chat', handleIncomingMessage)
        // 일부 서버 설정에서 일반 큐로 내려오는 경우 대비 보조 구독
        fallbackSubscriptionRef.current = client.subscribe('/queue/chat', handleIncomingMessage)
      },
      onStompError: (frame) => {
        console.error('STOMP 오류:', frame.headers['message'])
        setError(frame.headers['message'] || 'STOMP Error')
        setStatus('error')
      },
      onWebSocketError: (event) => {
        console.error('웹소켓 오류:', event)
        setError('WebSocket Error')
        setStatus('error')
      }
    })

    clientRef.current = client
    client.activate()

    return () => {
      try {
        subscriptionRef.current?.unsubscribe()
      } catch {}
      try {
        fallbackSubscriptionRef.current?.unsubscribe()
      } catch {}
      try {
        client.deactivate()
      } catch {}
      subscriptionRef.current = null
      fallbackSubscriptionRef.current = null
      clientRef.current = null
      setStatus('idle')
    }
  }, [wsUrl])

  const upsertChatByPeerUuid = useCallback((peerUuid: string) => {
    setChats(prev => {
      const exists = prev.some(c => c.id === peerUuid)
      if (exists) return prev
      const room: ChatRoom = {
        id: peerUuid,
        participant: buildParticipantFromUuid(peerUuid),
        messages: [],
        lastActivity: new Date().toISOString()
      }
      return [room, ...prev]
    })
    setSelectedChatId(peerUuid)
  }, [])

  const sendTextMessage = useCallback(async (receiverUuid: string, body: string) => {
    if (!clientRef.current || status !== 'connected') {
      throw new Error('소켓이 연결되지 않았습니다.')
    }
    const payload = {
      receiverUuid,
      type: 'TEXT',
      body
    }
    clientRef.current.publish({
      destination: '/pub/chat.send',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    })
  }, [status])

  // 채팅방 선택 시 읽지 않은 메시지 수 초기화하는 함수
  const handleChatSelect = useCallback((id: string | null) => {
    // 채팅방 선택 시 해당 방의 모든 메시지를 읽음으로 표시하고 읽지 않은 메시지 수 초기화
    if (id) {
      console.log('🔍 [채팅방 선택] 읽음 상태 초기화:', { chatId: id })
      
      setChats(prev => prev.map(room =>
        room.id === id
          ? {
              ...room,
              messages: room.messages.map(msg => ({
                ...msg,
                isRead: true
              })),
              participant: {
                ...room.participant,
                unreadCount: 0
              }
            }
          : room
      ))
      
      console.log('✅ [채팅방 선택] 읽음 상태 초기화 완료')
    }
    
    setSelectedChatId(id)
  }, [])

  return {
    status,
    error,
    chats,
    selectedChatId,
    setSelectedChatId: handleChatSelect,
    upsertChatByPeerUuid,
    sendTextMessage
  }
}



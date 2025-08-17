import React, { useMemo, useState } from 'react'
import { useStompChat } from '@/hooks/useStompChat'
import { useWaitingRoomStore } from '@/store/useWaitingRoomStore'
import { useVideoRoomStore } from '@/store/useVideoRoomStore'
import { useArtistVideoRoomStore } from '@/store/useArtistVideoRoomStore'
import { useAuthStore } from '@/store/useAuthStore'

const ChatSection: React.FC = () => {
  // 공통 버튼 스타일 (ControlBar와 동일)
  const baseButtonStyle: React.CSSProperties = {
    border: '1px solid #e5e7eb',
    borderRadius: '20px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '500',
    transition: 'all 0.15s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    letterSpacing: '0.3px',
    textTransform: 'uppercase',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
  }
  const { user } = useAuthStore()
  const { chatPeerUuid: waitingPeer } = useWaitingRoomStore()
  const { chatPeerUuid: videoPeer } = useVideoRoomStore()
  const { chatPeerUuid: artistPeer } = useArtistVideoRoomStore()
  // 우선순위: 영상통화(팬/아티스트) > 대기실
  const peerUuid = useMemo(
    () => videoPeer || artistPeer || waitingPeer || '',
    [waitingPeer, videoPeer, artistPeer],
  )

  const {
    status,
    error,
    chats,
    selectedChatId,
    setSelectedChatId,
    upsertChatByPeerUuid,
    sendTextMessage,
  } = useStompChat()

  const [input, setInput] = useState('')

  // 초기 선택: 상대 UUID가 있으면 방 생성/선택
  React.useEffect(() => {
    if (peerUuid) {
      upsertChatByPeerUuid(peerUuid)
      setSelectedChatId(peerUuid)
    }
  }, [peerUuid])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !selectedChatId) return
    try {
      await sendTextMessage(selectedChatId, input.trim())
      setInput('')
    } catch (err) {
      console.error('채팅 전송 실패:', err)
    }
  }

  return (
    <div
      data-tutorial="chat-section"
      style={{
        border: '1px solid #562F54',
        backgroundColor: '#ffffff',
        borderRadius: '6px',
        height: '50%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          backgroundColor: '#CCE9FF',
          padding: '12px 16px',
          borderBottom: '1px solid #562F54',
          fontWeight: '600',
          fontSize: '14px',
          color: '#24292f',
          letterSpacing: '0.3px',
        }}
      >
        채팅
      </div>

      {/* 채팅 메시지 영역 */}
      <div
        style={{
          flex: 1,
          padding: '16px',
          overflowY: 'auto',
          backgroundColor: '#f6f8fa',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
        }}
      >
        {/* 상태 표시 */}
        {status !== 'connected' && (
          <div style={{
            alignSelf: 'center',
            fontSize: '12px',
            color: status === 'error' ? '#ef4444' : '#656d76',
            marginBottom: '12px',
            padding: '8px 12px',
            backgroundColor: 'rgba(255, 255, 255, 0.7)',
            borderRadius: '12px',
            backdropFilter: 'blur(4px)',
          }}>
            {status === 'connecting' && '채팅 서버 연결 중...'}
            {status === 'idle' && '채팅 대기 중'}
            {status === 'error' && `채팅 오류: ${error || '연결 실패'}`}
          </div>
        )}

        {/* 선택된 방의 메시지 렌더링 */}
        {selectedChatId && (
          chats
            .find((c) => c.id === selectedChatId)?.messages
            .map((m) => (
              <div
                key={m.id}
                style={{
                  backgroundColor: m.senderId === user?.uuid ? '#562F54' : '#ffffff',
                  color: m.senderId === user?.uuid ? '#ffffff' : '#24292f',
                  padding: '10px 14px',
                  borderRadius: '18px',
                  marginBottom: '10px',
                  fontSize: '13px',
                  maxWidth: '75%',
                  marginLeft: m.senderId === user?.uuid ? 'auto' : '0',
                  border: m.senderId === user?.uuid ? 'none' : '1px solid #562F54',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                  lineHeight: '1.4',
                }}
              >
                {m.content}
              </div>
            ))
        )}
      </div>

      {/* 채팅 입력 영역 */}
      <form
        onSubmit={handleSubmit}
        style={{
          padding: '16px',
          borderTop: '1px solid #562F54',
          display: 'flex',
          gap: '8px',
          backgroundColor: '#fafbfc',
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="메시지를 입력하세요..."
          style={{
            flex: 1,
            padding: '10px 16px',
            border: '1px solid #562F54',
            borderRadius: '20px',
            fontSize: '13px',
            outline: 'none',
            backgroundColor: '#ffffff',
            color: '#24292f',
            transition: 'all 0.15s ease',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#562F54'
            e.target.style.boxShadow = '0 0 0 3px rgba(86, 47, 84, 0.1)'
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e1e4e8'
            e.target.style.boxShadow = 'none'
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || !selectedChatId || status !== 'connected'}
          onMouseEnter={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.backgroundColor = '#5AAFEF'
              e.currentTarget.style.transform = 'scale(1.02)'
            }
          }}
          onMouseLeave={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.backgroundColor = '#6BBFFF'
              e.currentTarget.style.transform = 'scale(1)'
            }
          }}
          style={{
            ...baseButtonStyle,
            backgroundColor:
              input.trim() && selectedChatId && status === 'connected'
                ? '#6BBFFF'
                : '#9ca3af',
            color: '#ffffff',
            borderColor: input.trim() && selectedChatId && status === 'connected'
                ? '#5AAFEF'
                : 'transparent',
            minWidth: '60px',
            cursor:
              input.trim() && selectedChatId && status === 'connected'
                ? 'pointer'
                : 'not-allowed',
            textTransform: 'none',
          }}
        >
          전송
        </button>
      </form>
    </div>
  )
}

export default ChatSection

import React, { useMemo, useState } from 'react'
import { useStompChat } from '@/hooks/useStompChat'
import { useWaitingRoomStore } from '@/store/useWaitingRoomStore'
import { useVideoRoomStore } from '@/store/useVideoRoomStore'
import { useArtistVideoRoomStore } from '@/store/useArtistVideoRoomStore'
import { useAuthStore } from '@/store/useAuthStore'

const ChatSection: React.FC = () => {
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
  }, [peerUuid, upsertChatByPeerUuid, setSelectedChatId])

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
        border: '2px solid #999',
        backgroundColor: 'white',
        height: '50%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          backgroundColor: '#e9e9e9',
          padding: '8px 12px',
          borderBottom: '1px solid #999',
          fontWeight: 'bold',
          fontSize: '16px',
          textAlign: 'center',
        }}
      >
        채팅
      </div>

      {/* 채팅 메시지 영역 */}
      <div
        style={{
          flex: 1,
          padding: '12px',
          overflowY: 'auto',
          backgroundColor: '#fafafa',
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
            color: status === 'error' ? '#c62828' : '#666',
            marginBottom: '8px'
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
                  backgroundColor: m.senderId === user?.uuid ? '#dcf8c6' : '#ffffff',
                  padding: '8px 12px',
                  borderRadius: '16px',
                  marginBottom: '8px',
                  fontSize: '14px',
                  maxWidth: '80%',
                  marginLeft: m.senderId === user?.uuid ? 'auto' : '0',
                  border: m.senderId === user?.uuid ? 'none' : '1px solid #ddd',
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
          padding: '12px',
          borderTop: '1px solid #ddd',
          display: 'flex',
          gap: '6px',
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="메시지를 입력하세요..."
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '20px',
            fontSize: '12px',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || !selectedChatId || status !== 'connected'}
          style={{
            backgroundColor:
              input.trim() && selectedChatId && status === 'connected'
                ? '#666'
                : '#ccc',
            color: 'white',
            padding: '8px 12px',
            border: 'none',
            borderRadius: '20px',
            fontSize: '12px',
            cursor:
              input.trim() && selectedChatId && status === 'connected'
                ? 'pointer'
                : 'not-allowed',
            minWidth: '50px',
          }}
        >
          전송
        </button>
      </form>
    </div>
  )
}

export default ChatSection

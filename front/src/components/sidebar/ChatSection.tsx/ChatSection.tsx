import React from 'react'
import { useChat } from '../../../hooks/useChat'

const ChatSection: React.FC = () => {
  const { chatMessage, messages, messagesEndRef, setChatMessage, sendMessage } =
    useChat()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage()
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
        {/* 기본 메시지들 */}
        <div
          style={{
            backgroundColor: '#e3f2fd',
            padding: '8px 12px',
            borderRadius: '16px',
            marginBottom: '8px',
            fontSize: '14px',
            maxWidth: '80%',
            alignSelf: 'flex-start',
          }}
        >
          💬 말풍선 메시지입니다
        </div>
        <div
          style={{
            backgroundColor: '#f3e5f5',
            padding: '8px 12px',
            borderRadius: '16px',
            marginBottom: '8px',
            fontSize: '14px',
            maxWidth: '80%',
            marginLeft: 'auto',
          }}
        >
          안녕하세요!
        </div>

        {/* 동적 메시지들 */}
        {messages.map((message, index) => (
          <div
            key={index}
            style={{
              backgroundColor: message.isUser ? '#dcf8c6' : '#ffffff',
              padding: '8px 12px',
              borderRadius: '16px',
              marginBottom: '8px',
              fontSize: '14px',
              maxWidth: '80%',
              marginLeft: message.isUser ? 'auto' : '0',
              border: message.isUser ? 'none' : '1px solid #ddd',
            }}
          >
            {message.text}
          </div>
        ))}

        {/* 스크롤 자동 이동을 위한 참조 */}
        <div ref={messagesEndRef} />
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
          value={chatMessage}
          onChange={(e) => setChatMessage(e.target.value)}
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
          disabled={!chatMessage.trim()}
          style={{
            backgroundColor: chatMessage.trim() ? '#666' : '#ccc',
            color: 'white',
            padding: '8px 12px',
            border: 'none',
            borderRadius: '20px',
            fontSize: '12px',
            cursor: chatMessage.trim() ? 'pointer' : 'not-allowed',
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

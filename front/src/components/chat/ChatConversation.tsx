import React, { useState, useRef, useEffect, useCallback } from 'react'
import type { ChatRoom } from '../../types/index'
import { getNameByUuid } from '../../api/auth'

interface ChatConversationProps {
  selectedChat?: ChatRoom
  sendTextMessage: (receiverUuid: string, body: string) => Promise<void>
}

const ChatConversation = React.memo<ChatConversationProps>(({ selectedChat, sendTextMessage }) => {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [participantName, setParticipantName] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 선택된 채팅의 참가자 이름 조회
  useEffect(() => {
    if (selectedChat) {
      const fetchParticipantName = async () => {
        console.log('참가자 이름 조회 시작:', selectedChat.participant.id);
        try {
          const name = await getNameByUuid(selectedChat.participant.id);
          console.log('참가자 이름 조회 성공:', selectedChat.participant.id, '->', name);
          setParticipantName(name);
        } catch (error) {
          console.error('참가자 이름 조회 실패:', error);
          // 에러 시 UUID를 그대로 사용
          setParticipantName(selectedChat.participant.id);
        }
      };
      
      fetchParticipantName();
    }
  }, [selectedChat]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [selectedChat?.messages, scrollToBottom]);

  // 모바일 환경에서 입력 필드 포커스 관리
  useEffect(() => {
    const handleFocus = () => {
      // 입력 필드 포커스 시 화면 위치 유지 제거 (레이아웃 깨짐 방지)
      // if (window.innerWidth <= 768) {
      //   setTimeout(() => {
      //     window.scrollTo(0, 0);
      //   }, 300);
      // }
    };

    const input = inputRef.current;
    if (input) {
      input.addEventListener('focus', handleFocus);
      return () => {
        input.removeEventListener('focus', handleFocus);
      };
    }
  }, []);

  const formatTime = useCallback((timestamp: string) => {
    // timestamp는 ISO 문자열(수신 sentAt을 변환한 값)이라고 가정
    const d = new Date(timestamp)
    const timeStr = d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })
    return `${timeStr}`
  }, [])

  const handleSendMessage = useCallback(async () => {
    if (!message.trim() || !selectedChat || isSending) return
    setIsSending(true)
    try {
      await sendTextMessage(selectedChat.id, message.trim())
      setMessage('')
      setTimeout(() => {
        inputRef.current?.focus()
      }, 0)
    } catch (error) {
      console.error('메시지 전송 실패:', error)
    } finally {
      setIsSending(false)
    }
  }, [message, selectedChat, isSending, sendTextMessage])

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  // 입력 필드 클릭 핸들러
  const handleInputClick = useCallback(() => {
    // 모바일에서 입력 필드 클릭 시 화면 위치 유지 제거 (레이아웃 깨짐 방지)
    // if (window.innerWidth <= 768) {
    //   setTimeout(() => {
    //     window.scrollTo(0, 0);
    //   }, 100);
    // }
  }, []);

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center p-6 sm:p-8">
          <div className="text-gray-400 text-5xl sm:text-6xl mb-4 sm:mb-6">💬</div>
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">
            채팅을 선택해주세요
          </h3>
          <p className="text-gray-500 text-sm">
            왼쪽 목록에서 대화할 사용자를 선택하세요
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white h-full min-h-0">
      {/* 채팅 헤더 - 고정 */}
      <div className="flex-shrink-0 p-4 sm:p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-sm">
            <span className="text-sm font-medium text-white">
              {participantName.charAt(0) || selectedChat.participant.name.charAt(0) || '?'}
            </span>
          </div>
          <div className="flex-1">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
              {participantName || selectedChat.participant.name}
            </h3>
            <p className="text-xs sm:text-sm text-blue-600 truncate mt-1">
              {selectedChat.participant.eventTitle}
            </p>
          </div>
        </div>
      </div>

      {/* 메시지 영역 - 스크롤 가능 */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2 sm:space-y-3 min-h-0 bg-gray-50">
        {selectedChat.messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-gray-400 text-3xl sm:text-4xl mb-3 sm:mb-4">💬</div>
              <p className="text-gray-500 text-sm">첫 번째 메시지를 보내보세요!</p>
            </div>
          </div>
        ) : (
          selectedChat.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.isFromManager ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex flex-col ${msg.isFromManager ? 'items-end' : 'items-start'} max-w-[70%]`}>
                <div className={`px-3 sm:px-4 py-2 sm:py-3 rounded-2xl shadow-sm ${
                  msg.isFromManager 
                    ? 'bg-blue-500 text-white rounded-br-md' 
                    : 'bg-white text-gray-900 border border-gray-200 rounded-bl-md'
                }`}>
                  <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                </div>
                <div className={`flex items-center mt-1 space-x-1 ${
                  msg.isFromManager ? 'justify-end' : 'justify-start'
                }`}>
                   <span className="text-xs text-gray-500">{formatTime(msg.timestamp)}</span>
                   {/* 읽음 상태 표시 */}
                   {!msg.isFromManager && !msg.isRead && (
                     <div className="w-2 h-2 bg-blue-500 rounded-full ml-1" title="읽지 않음"></div>
                   )}
                   {!msg.isFromManager && msg.isRead && (
                     <div className="w-2 h-2 bg-gray-400 rounded-full ml-1" title="읽음"></div>
                   )}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 메시지 입력 - 고정 */}
      <div className="flex-shrink-0 p-4 sm:p-6 border-t border-gray-200 bg-white">
        <div className="flex space-x-2 sm:space-x-3">
          <input
            ref={inputRef}
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            onClick={handleInputClick}
            placeholder="메시지를 입력하세요..."
            className="flex-1 px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            disabled={isSending}
          />
          <button
            onClick={handleSendMessage}
            disabled={!message.trim() || isSending}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
          >
            {isSending ? (
              <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

ChatConversation.displayName = 'ChatConversation';

export default ChatConversation; 
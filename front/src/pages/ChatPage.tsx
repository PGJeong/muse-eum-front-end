import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Navigate } from 'react-router-dom'
import type { ChatRoom } from '../types/index'
import { useAuthStore } from '../store/useAuthStore'
import ChatList from '../components/chat/ChatList'
import ChatConversation from '../components/chat/ChatConversation'
import SearchBar from '../components/common/SearchBar'
import LoadingSkeleton from '../components/common/LoadingSkeleton'
import ErrorState from '../components/common/ErrorState'
import { useStompChat } from '@/hooks/useStompChat'

const ChatPage: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore()
  const { status, error, chats, selectedChatId, setSelectedChatId, upsertChatByPeerUuid, sendTextMessage } = useStompChat()
  const [searchQuery, setSearchQuery] = useState('')
  const [peerUuidInput, setPeerUuidInput] = useState('')

  // 매니저 권한 체크
  if (!isAuthenticated || user?.role !== 'MANAGER') {
    return <Navigate to="/" replace />
  }

  // 모바일 환경에서 키보드로 인한 화면 이동 방지
  useEffect(() => {
    const preventScroll = (e: TouchEvent) => {
      // 입력 필드가 아닌 곳에서 터치 시 스크롤 방지
      const target = e.target as HTMLElement;
      if (!target.closest('input') && !target.closest('textarea')) {
        e.preventDefault();
      }
    };

    // 뷰포트 고정
    const originalViewport = document.querySelector('meta[name="viewport"]');
    const fixedViewport = document.createElement('meta');
    fixedViewport.name = 'viewport';
    fixedViewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
    
    if (originalViewport) {
      originalViewport.remove();
    }
    document.head.appendChild(fixedViewport);

    // 터치 이벤트 리스너 추가
    document.addEventListener('touchmove', preventScroll, { passive: false });

    return () => {
      // 클린업
      document.removeEventListener('touchmove', preventScroll);
      if (fixedViewport.parentNode) {
        fixedViewport.remove();
      }
      if (originalViewport) {
        document.head.appendChild(originalViewport);
      }
    };
  }, []);

  // 선택된 채팅 방
  const selectedChat: ChatRoom | undefined = useMemo(
    () => chats.find(c => c.id === selectedChatId),
    [chats, selectedChatId]
  )

  // 채팅 선택 핸들러
  const handleChatSelect = useCallback((chat: ChatRoom) => {
    setSelectedChatId(chat.id)
    
    // 모바일에서 채팅 선택 시 스크롤 위치 복원 제거 (레이아웃 깨짐 방지)
    // if (window.innerWidth <= 768) {
    //   setTimeout(() => {
    //     window.scrollTo(0, 0);
    //   }, 100);
    // }
  }, [setSelectedChatId]);

  // 채팅 삭제 핸들러
  const handleChatDelete = useCallback((chatId: string) => {
    // 삭제 확인 다이얼로그 (실제 구현에서는 모달 사용 권장)
    if (window.confirm('이 채팅을 삭제하시겠습니까?')) {
      // 프론트 단 삭제만 수행 (백엔드 보관은 유지)
      // 화면에서만 숨김 처리: 현재 간단히 필터링
      // 별도 상태로 관리하지 않고 임시로 무시
      // 실제 서비스에서는 서버에 대화 숨김/삭제 요청 필요
      // 여기서는 목록에서 제거된 상태를 반영하기 위해 로컬에서 필터링된 목록을 구성
      // 채팅 훅이 소유한 상태를 직접 변경하지 않기 위해 선택 해제만 처리
      
      // 삭제된 채팅이 현재 선택된 채팅인 경우 선택 해제
      if (selectedChat?.id === chatId) {
        setSelectedChatId(null)
      }
    }
  }, [selectedChat?.id, setSelectedChatId])

  if (status === 'connecting' || status === 'idle') {
    return (
      <div className="min-h-screen bg-gray-50 pt-nav">
        <div className="max-w-7xl mx-auto">
          <div className="p-6">
            <LoadingSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-nav">
        <div className="max-w-7xl mx-auto">
          <div className="p-6">
            <ErrorState 
              error={error}
              onRetry={() => window.location.reload()}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
<<<<<<< HEAD
    <div className="bg-gray-50 overflow-hidden chat-container">
      <div className="max-w-7xl mx-auto p-2 sm:p-4" style={{ height: 'calc(100vh - var(--nav-h, 64px))' }}>
=======
    <div className="min-h-screen bg-gray-50 overflow-hidden chat-container pt-nav">
      <div className="max-w-7xl mx-auto h-screen p-2 sm:p-4">
>>>>>>> 50e1edb5cd63b7cfbb49c29ac8a3132337606a8f
        <div className="flex h-full bg-white rounded-lg shadow-lg overflow-hidden">
          {/* 왼쪽 패널 - 채팅 목록 */}
          <div className="w-full sm:w-1/3 flex flex-col bg-gray-50 min-h-0">
            {/* 검색 바 */}
            <div className="flex-shrink-0 p-4 sm:p-6 bg-white border-b border-gray-200">
              <div className="space-y-3">
                <SearchBar
                  placeholder="사용자를 입력해주세요."
                  onSearch={setSearchQuery}
                />
                <div className="flex gap-2">
                  <input
                    value={peerUuidInput}
                    onChange={(e) => setPeerUuidInput(e.target.value)}
                    placeholder="상대 UUID를 입력 후 시작"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <button
                    className="px-3 py-2 bg-blue-500 text-white text-sm rounded-md disabled:opacity-50"
                    disabled={!peerUuidInput.trim()}
                    onClick={() => {
                      const uuid = peerUuidInput.trim()
                      if (!uuid) return
                      upsertChatByPeerUuid(uuid)
                      setPeerUuidInput('')
                    }}
                  >
                    대화 시작
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <div>
                    상태: {status === 'connected' ? '연결됨' : status === 'error' ? '오류' : '연결 중'}
                  </div>
                  <div className="truncate">
                    내 UUID: <span className="font-mono">{user?.uuid}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* 채팅 목록 */}
            <div className="flex-1 bg-white min-h-0">
              <ChatList
                chats={chats}
                selectedChatId={selectedChat?.id}
                onChatSelect={handleChatSelect}
                onChatDelete={handleChatDelete}
                searchQuery={searchQuery}
              />
            </div>
          </div>

          {/* 오른쪽 패널 - 채팅 대화 */}
          <div className="hidden sm:flex flex-1 bg-white border-l border-gray-200 min-h-0">
            <ChatConversation selectedChat={selectedChat} sendTextMessage={sendTextMessage} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage; 
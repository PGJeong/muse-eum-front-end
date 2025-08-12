import React, { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { getChatList, getChatMessages } from '../api/chat';
import type { ChatRoom, ChatMessage } from '../types/index';
import { useAuthStore } from '../store/useAuthStore';
import ChatList from '../components/chat/ChatList';
import ChatConversation from '../components/chat/ChatConversation';
import SearchBar from '../components/common/SearchBar';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ErrorState from '../components/common/ErrorState';

const ChatPage: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [chats, setChats] = useState<ChatRoom[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatRoom | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 매니저 권한 체크
  if (!isAuthenticated || user?.role !== 'MANAGER') {
    return <Navigate to="/" replace />;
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

  // 채팅 목록 로드
  const loadChats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getChatList();
      setChats(response.chats);
    } catch (err) {
      setError('채팅 목록을 불러오는데 실패했습니다.');
      console.error('채팅 목록 로드 실패:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 선택된 채팅방 메시지 업데이트
  const loadChatMessages = useCallback(async (chatId: string) => {
    try {
      const chatData = await getChatMessages(chatId);
      setChats(prevChats => 
        prevChats.map(chat => 
          chat.id === chatId ? chatData : chat
        )
      );
      setSelectedChat(chatData);
    } catch (err) {
      console.error('채팅 메시지 로드 실패:', err);
    }
  }, []);

  // 채팅 선택 핸들러
  const handleChatSelect = useCallback((chat: ChatRoom) => {
    setSelectedChat(chat);
    loadChatMessages(chat.id);
    
    // 모바일에서 채팅 선택 시 스크롤 위치 복원 제거 (레이아웃 깨짐 방지)
    // if (window.innerWidth <= 768) {
    //   setTimeout(() => {
    //     window.scrollTo(0, 0);
    //   }, 100);
    // }
  }, [loadChatMessages]);

  // 채팅 삭제 핸들러
  const handleChatDelete = useCallback((chatId: string) => {
    // 삭제 확인 다이얼로그 (실제 구현에서는 모달 사용 권장)
    if (window.confirm('이 채팅을 삭제하시겠습니까?')) {
      setChats(prevChats => prevChats.filter(chat => chat.id !== chatId));
      
      // 삭제된 채팅이 현재 선택된 채팅인 경우 선택 해제
      if (selectedChat?.id === chatId) {
        setSelectedChat(undefined);
      }
    }
  }, [selectedChat?.id]);

  // 메시지 전송 핸들러
  const handleMessageSent = useCallback((newMessage: ChatMessage) => {
    if (!selectedChat) return;

    // 선택된 채팅방의 메시지 업데이트
    setSelectedChat(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: [...prev.messages, newMessage],
        lastActivity: newMessage.timestamp
      };
    });

    // 전체 채팅 목록에서도 해당 채팅방 업데이트
    setChats(prevChats => 
      prevChats.map(chat => 
        chat.id === selectedChat.id 
          ? {
              ...chat,
              messages: [...chat.messages, newMessage],
              lastActivity: newMessage.timestamp,
              participant: {
                ...chat.participant,
                lastMessage: newMessage.content,
                lastMessageTime: newMessage.timestamp
              }
            }
          : chat
      )
    );
  }, [selectedChat]);

  // 초기 로드
  useEffect(() => {
    loadChats();
  }, [loadChats]);

  if (isLoading) {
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
              onRetry={loadChats}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 overflow-hidden chat-container pt-nav">
      <div className="max-w-7xl mx-auto h-screen p-2 sm:p-4">
        <div className="flex h-full bg-white rounded-lg shadow-lg overflow-hidden">
          {/* 왼쪽 패널 - 채팅 목록 */}
          <div className="w-full sm:w-1/3 flex flex-col bg-gray-50 min-h-0">
            {/* 검색 바 */}
            <div className="flex-shrink-0 p-4 sm:p-6 bg-white border-b border-gray-200">
              <SearchBar
                placeholder="사용자를 입력해주세요."
                onSearch={setSearchQuery}
              />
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
            <ChatConversation
              selectedChat={selectedChat}
              onMessageSent={handleMessageSent}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage; 
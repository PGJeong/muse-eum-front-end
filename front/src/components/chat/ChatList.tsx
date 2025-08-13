import React, { useMemo, useState, useEffect } from 'react';
import type { ChatRoom } from '../../types/index';
import { getNameByUuid } from '../../api/auth';

interface ChatListProps {
  chats: ChatRoom[];
  selectedChatId?: string;
  onChatSelect: (chat: ChatRoom) => void;
  onChatDelete?: (chatId: string) => void;
  searchQuery: string;
}

const ChatList = React.memo<ChatListProps>(({ 
  chats, 
  selectedChatId, 
  onChatSelect, 
  onChatDelete,
  searchQuery 
}) => {
  const [nameCache, setNameCache] = useState<Record<string, string>>({});
  const [loadingNames, setLoadingNames] = useState<Set<string>>(new Set());

  // UUID로 이름 조회하는 함수
  const fetchNameByUuid = async (uuid: string) => {
    if (nameCache[uuid] || loadingNames.has(uuid)) return;
    
    console.log('이름 조회 시작:', uuid);
    setLoadingNames(prev => new Set(prev).add(uuid));
    try {
      const name = await getNameByUuid(uuid);
      console.log('이름 조회 성공:', uuid, '->', name);
      setNameCache(prev => ({ ...prev, [uuid]: name }));
    } catch (error) {
      console.error('이름 조회 실패:', error);
      // 에러 시 UUID를 그대로 사용
      setNameCache(prev => ({ ...prev, [uuid]: uuid }));
    } finally {
      setLoadingNames(prev => {
        const newSet = new Set(prev);
        newSet.delete(uuid);
        return newSet;
      });
    }
  };

  // 채팅 목록에서 UUID를 이름으로 변환
  const chatsWithNames = useMemo(() => {
    return chats.map(chat => {
      const participantUuid = chat.participant.id;
      const displayName = nameCache[participantUuid] || participantUuid;
      
      // 이름이 캐시에 없으면 조회
      if (!nameCache[participantUuid] && !loadingNames.has(participantUuid)) {
        fetchNameByUuid(participantUuid);
      }
      
      return {
        ...chat,
        participant: {
          ...chat.participant,
          name: displayName
        }
      };
    });
  }, [chats, nameCache, loadingNames]);

  const filteredAndSortedChats = useMemo(() => {
    let filtered = chatsWithNames;
    
    // 검색 필터링
    if (searchQuery.trim()) {
      filtered = chatsWithNames.filter(chat => 
        chat.participant.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // 최신순 정렬 (lastActivity 기준)
    return filtered.sort((a, b) => {
      const dateA = new Date(a.lastActivity).getTime();
      const dateB = new Date(b.lastActivity).getTime();
      return dateB - dateA; // 최신순
    });
  }, [chatsWithNames, searchQuery]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    if (diffInHours < 24) {
      return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })
    }
    return date.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })
  }

  const handleDeleteClick = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation(); // 이벤트 버블링 방지
    if (onChatDelete) {
      onChatDelete(chatId);
    }
  };

  return (
    <div className="w-full h-full bg-white">
      <div className="p-3 sm:p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">1:1 채팅</h2>
            <p className="text-xs text-gray-600 mt-0.5">총 {filteredAndSortedChats.length}개의 대화</p>
          </div>
        </div>
      </div>
      
      <div className="overflow-y-auto h-[calc(100vh-180px)] sm:h-[calc(100vh-180px)]">
        {filteredAndSortedChats.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-500 p-4 sm:p-6">
            <div className="text-center">
              <div className="text-gray-400 text-4xl mb-2">💬</div>
              <p className="text-sm">
                {searchQuery ? '검색 결과가 없습니다.' : '채팅 목록이 없습니다.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-2 sm:p-2">
            {filteredAndSortedChats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => onChatSelect(chat)}
                className={`p-3 sm:p-4 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gray-50 group relative mb-2 ${
                  selectedChatId === chat.id 
                    ? 'bg-blue-50 border border-blue-200 shadow-sm' 
                    : 'border border-transparent hover:border-gray-200'
                }`}
              >
                <div className="flex items-start space-x-3 sm:space-x-4">
                  {/* 아바타 */}
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-sm">
                      <span className="text-sm font-medium text-white">
                        {chat.participant.name.charAt(0) || '?'}
                      </span>
                    </div>
                    {chat.participant.isOnline && (
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-full border-2 border-white shadow-sm" />
                    )}
                    {chat.participant.unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 rounded-full flex items-center justify-center shadow-sm">
                        <span className="text-xs text-white font-medium">
                          {chat.participant.unreadCount > 9 ? '9+' : chat.participant.unreadCount}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* 채팅 정보 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {chat.participant.name}
                      </h3>
                      <div className="flex items-center space-x-2">
                        {/* 삭제 버튼 */}
                        {onChatDelete && (
                          <button
                            onClick={(e) => handleDeleteClick(e, chat.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full"
                            title="채팅 삭제"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                        <span className="text-xs text-gray-500 flex-shrink-0">
                          {formatTime(chat.participant.lastMessageTime || chat.lastActivity)}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-600 mb-1 truncate text-left">
                      {chat.participant.lastMessage || '새로운 메시지가 없습니다.'}
                    </p>
                    
                    <p className="text-xs text-blue-600 truncate font-medium text-left">
                      {chat.participant.eventTitle}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

ChatList.displayName = 'ChatList';

export default ChatList; 
import React, { useMemo, useState } from 'react';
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
      <div className="p-4 border-b border-gray-100 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">대화 목록</h2>
            <p className="text-sm text-gray-500 mt-1">총 {filteredAndSortedChats.length}개의 대화</p>
          </div>
        </div>
      </div>
      
      <div className="overflow-y-auto h-[calc(100vh-280px)]">
        {filteredAndSortedChats.length === 0 ? (
                     <div className="flex items-center justify-center h-64 text-gray-500 p-6">
             <div className="text-center">
               <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                 <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                 </svg>
               </div>
              <p className="text-gray-600 font-medium">
                {searchQuery ? '검색 결과가 없습니다.' : '아직 대화가 없습니다.'}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {searchQuery ? '다른 검색어를 시도해보세요.' : '새로운 대화를 시작해보세요.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3">
            {filteredAndSortedChats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => onChatSelect(chat)}
                                 className={`p-4 rounded-xl cursor-pointer transition-all duration-200 group relative mb-3 ${
                   selectedChatId === chat.id 
                     ? 'bg-blue-50 border-2 border-blue-200 shadow-md' 
                     : 'border border-gray-100 hover:border-blue-200 hover:bg-blue-25 hover:shadow-sm'
                 }`}
              >
                <div className="flex items-start space-x-4">
                                     {/* 아바타 */}
                   <div className="relative flex-shrink-0">
                     <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-sm">
                       <span className="text-sm font-semibold text-white">
                         {chat.participant.name.charAt(0) || '?'}
                       </span>
                     </div>
                     {chat.participant.isOnline && (
                       <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-sm" />
                     )}
                   </div>
                  
                  {/* 채팅 정보 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {chat.participant.name}
                      </h3>
                      <div className="flex items-center space-x-2">
                        {/* 삭제 버튼 */}
                        {onChatDelete && (
                          <button
                            onClick={(e) => handleDeleteClick(e, chat.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full"
                            title="채팅 삭제"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                        <span className="text-xs text-gray-500 flex-shrink-0 font-medium">
                          {formatTime(chat.participant.lastMessageTime || chat.lastActivity)}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2 truncate text-left leading-relaxed">
                      {chat.participant.lastMessage || '새로운 메시지가 없습니다.'}
                    </p>
                    
                                         <div className="flex items-center space-x-2">
                       <p className="text-xs text-blue-600 truncate font-medium text-left">
                         {chat.participant.eventTitle}
                       </p>
                     </div>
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
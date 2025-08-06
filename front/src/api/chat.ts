import type { ChatListResponse, SendMessageRequest, SendMessageResponse, ChatRoom } from '../types/index';

// 더미 데이터 생성
const generateDummyChats = (): ChatRoom[] => {
  const dummyNames = ['김동규', '이민수', '박지영', '최수진', '정현우', '한소영', '임태호', '윤서연', '강동현'];
  const dummyEvents = [
    '에이티즈 (ATEEZ) - 10th Mini Album [GOLDEN HOUR : Part.1]',
    '블랙핑크 (BLACKPINK) - BORN PINK World Tour',
    '뉴진스 (NewJeans) - Get Up Album',
    '세븐틴 (SEVENTEEN) - FML Album',
    '투모로우바이투게더 (TXT) - The Name Chapter: TEMPTATION'
  ];

  return dummyNames.map((name, index) => ({
    id: `chat-${index + 1}`,
    participant: {
      id: `user-${index + 1}`,
      name,
      avatar: `/api/avatars/${index + 1}`,
      lastMessage: index % 3 === 0 ? '안녕하세요! 이벤트에 대해 문의드립니다.' : 
                  index % 3 === 1 ? '네, 알겠습니다. 감사합니다!' : 
                  '혹시 다른 문의사항이 있으시면 언제든 말씀해주세요.',
      lastMessageTime: new Date(Date.now() - (index * 1000 * 60 * 30)).toISOString(),
      unreadCount: index % 4 === 0 ? 2 : index % 4 === 1 ? 1 : 0,
      isOnline: index % 3 === 0,
      eventId: `event-${(index % 5) + 1}`,
      eventTitle: dummyEvents[index % 5]
    },
    messages: [
      {
        id: `msg-${index}-1`,
        senderId: `user-${index + 1}`,
        senderName: name,
        content: '안녕하세요! 이벤트에 대해 문의드립니다.',
        timestamp: new Date(Date.now() - (index * 1000 * 60 * 60)).toISOString(),
        isFromManager: false
      },
      {
        id: `msg-${index}-2`,
        senderId: 'manager',
        senderName: '매니저',
        content: '안녕하세요! 어떤 문의사항이 있으신가요?',
        timestamp: new Date(Date.now() - (index * 1000 * 60 * 55)).toISOString(),
        isFromManager: true
      },
      {
        id: `msg-${index}-3`,
        senderId: `user-${index + 1}`,
        senderName: name,
        content: index % 3 === 0 ? '이벤트 참여 방법을 알려주세요.' : 
                index % 3 === 1 ? '네, 알겠습니다. 감사합니다!' : 
                '혹시 다른 문의사항이 있으시면 언제든 말씀해주세요.',
        timestamp: new Date(Date.now() - (index * 1000 * 60 * 30)).toISOString(),
        isFromManager: false
      }
    ],
    lastActivity: new Date(Date.now() - (index * 1000 * 60 * 30)).toISOString()
  }));
};

// 채팅 목록 조회
export const getChatList = async (): Promise<ChatListResponse> => {
  try {
    // 실제 API 호출 시 사용할 코드
    // const response = await axiosInstance.get('/api/chat/list');
    // return response.data;
    
    // 더미 데이터 반환
    const chats = generateDummyChats();
    return {
      chats,
      totalCount: chats.length
    };
  } catch (error) {
    console.error('채팅 목록 조회 실패:', error);
    throw error;
  }
};

// 특정 채팅방 메시지 조회
export const getChatMessages = async (roomId: string): Promise<ChatRoom> => {
  try {
    // 실제 API 호출 시 사용할 코드
    // const response = await axiosInstance.get(`/api/chat/${roomId}/messages`);
    // return response.data;
    
    // 더미 데이터에서 해당 채팅방 찾기
    const chats = generateDummyChats();
    const chat = chats.find(c => c.id === roomId);
    
    if (!chat) {
      throw new Error('채팅방을 찾을 수 없습니다.');
    }
    
    return chat;
  } catch (error) {
    console.error('채팅 메시지 조회 실패:', error);
    throw error;
  }
};

// 메시지 전송
export const sendMessage = async (request: SendMessageRequest): Promise<SendMessageResponse> => {
  try {
    // 실제 API 호출 시 사용할 코드
    // const response = await axiosInstance.post('/api/chat/send', request);
    // return response.data;
    
    // 더미 응답
    const newMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'manager',
      senderName: '매니저',
      content: request.content,
      timestamp: new Date().toISOString(),
      isFromManager: true
    };
    
    return {
      message: newMessage,
      success: true
    };
  } catch (error) {
    console.error('메시지 전송 실패:', error);
    throw error;
  }
}; 
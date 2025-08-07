export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  isFromManager: boolean;
}

export interface ChatParticipant {
  id: string;
  name: string;
  avatar?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  isOnline: boolean;
  eventId: string;
  eventTitle: string;
}

export interface ChatRoom {
  id: string;
  participant: ChatParticipant;
  messages: ChatMessage[];
  lastActivity: string;
}

export interface ChatListResponse {
  chats: ChatRoom[];
  totalCount: number;
}

export interface SendMessageRequest {
  roomId: string;
  content: string;
}

export interface SendMessageResponse {
  message: ChatMessage;
  success: boolean;
} 
import type { Photobook, Member } from '@/types/photobook'

/**
 * 포토북 상세 페이지용 목데이터
 * 개발 환경에서 백엔드 데이터가 없을 때 사용
 */
export const getMockPhotobookData = (id: string): { success: boolean; data: Photobook } => {
  const mockMembers: Member[] = [
    {
      id: '1',
      name: '윈터',
      photos: [
        {
          id: '1',
          url: 'https://via.placeholder.com/400x600/FF6B6B/FFFFFF?text=윈터+사진1',
          memberId: '1',
          timestamp: '2024-01-15T10:30:00Z'
        },
        {
          id: '2',
          url: 'https://via.placeholder.com/400x600/4ECDC4/FFFFFF?text=윈터+사진2',
          memberId: '1',
          timestamp: '2024-01-15T10:35:00Z'
        },
        {
          id: '3',
          url: 'https://via.placeholder.com/400x600/45B7D1/FFFFFF?text=윈터+사진3',
          memberId: '1',
          timestamp: '2024-01-15T10:40:00Z'
        }
      ]
    },
    {
      id: '2',
      name: '카리나',
      photos: [
        {
          id: '4',
          url: 'https://via.placeholder.com/400x600/96CEB4/FFFFFF?text=카리나+사진1',
          memberId: '2',
          timestamp: '2024-01-15T11:00:00Z'
        },
        {
          id: '5',
          url: 'https://via.placeholder.com/400x600/FFEAA7/FFFFFF?text=카리나+사진2',
          memberId: '2',
          timestamp: '2024-01-15T11:05:00Z'
        },
        {
          id: '6',
          url: 'https://via.placeholder.com/400x600/DDA0DD/FFFFFF?text=카리나+사진3',
          memberId: '2',
          timestamp: '2024-01-15T11:10:00Z'
        }
      ]
    },
    {
      id: '3',
      name: '지젤',
      photos: [
        {
          id: '7',
          url: 'https://via.placeholder.com/400x600/98D8C8/FFFFFF?text=지젤+사진1',
          memberId: '3',
          timestamp: '2024-01-15T11:30:00Z'
        },
        {
          id: '8',
          url: 'https://via.placeholder.com/400x600/F7DC6F/FFFFFF?text=지젤+사진2',
          memberId: '3',
          timestamp: '2024-01-15T11:35:00Z'
        },
        {
          id: '9',
          url: 'https://via.placeholder.com/400x600/BB8FCE/FFFFFF?text=지젤+사진3',
          memberId: '3',
          timestamp: '2024-01-15T11:40:00Z'
        }
      ]
    },
    {
      id: '4',
      name: '닝닝',
      photos: [
        {
          id: '10',
          url: 'https://via.placeholder.com/400x600/85C1E9/FFFFFF?text=닝닝+사진1',
          memberId: '4',
          timestamp: '2024-01-15T12:00:00Z'
        },
        {
          id: '11',
          url: 'https://via.placeholder.com/400x600/F8C471/FFFFFF?text=닝닝+사진2',
          memberId: '4',
          timestamp: '2024-01-15T12:05:00Z'
        },
        {
          id: '12',
          url: 'https://via.placeholder.com/400x600/D7BDE2/FFFFFF?text=닝닝+사진3',
          memberId: '4',
          timestamp: '2024-01-15T12:10:00Z'
        }
      ]
    }
  ]

  const mockPhotobook: Photobook = {
    id: id,
    title: '에스파 6집 영통 팬싸',
    artist: '에스파',
    coverImage: 'https://via.placeholder.com/400x600/FF6B6B/FFFFFF?text=커버',
    eventName: '에스파 6집 영통 팬싸',
    releaseDate: '2024-01-15',
    members: mockMembers.map(member => member.id),
    smileDetectionCompleted: true
  }

  return {
    success: true,
    data: mockPhotobook
  }
}

/**
 * 스크립트 페이지용 목데이터
 */
export const getMockScriptData = (id: string): { success: boolean; data: Photobook } => {
  const mockMembers: Member[] = [
    {
      id: '1',
      name: '윈터',
      photos: []
    },
    {
      id: '2',
      name: '카리나',
      photos: []
    },
    {
      id: '3',
      name: '지젤',
      photos: []
    },
    {
      id: '4',
      name: '닝닝',
      photos: []
    }
  ]

  const mockPhotobook: Photobook = {
    id: id,
    title: '에스파 6집 영통 팬싸',
    artist: '에스파',
    coverImage: 'https://via.placeholder.com/400x600/FF6B6B/FFFFFF?text=커버',
    eventName: '에스파 6집 영통 팬싸',
    releaseDate: '2024-01-15',
    members: mockMembers.map(member => member.id),
    smileDetectionCompleted: true
  }

  return {
    success: true,
    data: mockPhotobook
  }
} 
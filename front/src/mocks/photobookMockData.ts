import type { Photobook, Member } from '@/types/photobook'
import type { SmileStatusResponse, SmileCandidatesResponse, SmileFinalResponse } from '@/types/photobook'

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
        }
      ]
    },
    {
      id: '2',
      name: '카리나',
      photos: [
        {
          id: '3',
          url: 'https://via.placeholder.com/400x600/45B7D1/FFFFFF?text=카리나+사진1',
          memberId: '2',
          timestamp: '2024-01-15T10:40:00Z'
        },
        {
          id: '4',
          url: 'https://via.placeholder.com/400x600/96CEB4/FFFFFF?text=카리나+사진2',
          memberId: '2',
          timestamp: '2024-01-15T10:45:00Z'
        }
      ]
    },
    {
      id: '3',
      name: '지젤',
      photos: [
        {
          id: '5',
          url: 'https://via.placeholder.com/400x600/FFEAA7/FFFFFF?text=지젤+사진1',
          memberId: '3',
          timestamp: '2024-01-15T10:50:00Z'
        },
        {
          id: '6',
          url: 'https://via.placeholder.com/400x600/DDA0DD/FFFFFF?text=지젤+사진2',
          memberId: '3',
          timestamp: '2024-01-15T10:55:00Z'
        }
      ]
    },
    {
      id: '4',
      name: '닝닝',
      photos: [
        {
          id: '7',
          url: 'https://via.placeholder.com/400x600/98D8C8/FFFFFF?text=닝닝+사진1',
          memberId: '4',
          timestamp: '2024-01-15T11:00:00Z'
        },
        {
          id: '8',
          url: 'https://via.placeholder.com/400x600/F7DC6F/FFFFFF?text=닝닝+사진2',
          memberId: '4',
          timestamp: '2024-01-15T11:05:00Z'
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
    smileDetectionCompleted: true,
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
      photos: [
        {
          id: '1',
          url: 'https://via.placeholder.com/400x600/FF6B6B/FFFFFF?text=윈터+스크립트',
          memberId: '1',
          timestamp: '2024-01-15T10:30:00Z'
        }
      ]
    },
    {
      id: '2',
      name: '카리나',
      photos: [
        {
          id: '2',
          url: 'https://via.placeholder.com/400x600/4ECDC4/FFFFFF?text=카리나+스크립트',
          memberId: '2',
          timestamp: '2024-01-15T10:35:00Z'
        }
      ]
    }
  ]

  const mockPhotobook: Photobook = {
    id: id,
    title: '에스파 6집 영통 팬싸 스크립트',
    artist: '에스파',
    coverImage: 'https://via.placeholder.com/400x600/FF6B6B/FFFFFF?text=스크립트+커버',
    eventName: '에스파 6집 영통 팬싸',
    releaseDate: '2024-01-15',
    members: mockMembers.map(member => member.id),
    smileDetectionCompleted: false,
  }

  return {
    success: true,
    data: mockPhotobook
  }
}

// 웃음탐지 관련 목업 데이터
export const getMockSmileStatus = (_photobookId: string): SmileStatusResponse => {
  // 랜덤하게 true/false 반환 (개발 테스트용)
  const isCompleted = Math.random() > 0.5
  
  return {
    httpStatus: {
      error: false,
      is4xxClientError: false,
      is5xxServerError: false,
      is1xxInformational: false,
      is2xxSuccessful: true,
      is3xxRedirection: false
    },
    isSuccess: true,
    message: isCompleted ? "웃음탐지가 완료되었습니다." : "웃음탐지가 완료되지 않았습니다.",
    code: 200,
    result: isCompleted
  }
}

export const getMockSmileCandidates = (photobookId: string): SmileCandidatesResponse => {
  return {
    httpStatus: {
      error: false,
      is4xxClientError: false,
      is5xxServerError: false,
      is1xxInformational: false,
      is2xxSuccessful: true,
      is3xxRedirection: false
    },
    isSuccess: true,
    message: "웃음탐지 후보 이미지를 성공적으로 조회했습니다.",
    code: 200,
    result: {
      photobookId: parseInt(photobookId),
      artistUuid: "artist-uuid-123",
      imageUrl: [
        "https://via.placeholder.com/400x600/FF6B6B/FFFFFF?text=웃음탐지+후보1",
        "https://via.placeholder.com/400x600/4ECDC4/FFFFFF?text=웃음탐지+후보2",
        "https://via.placeholder.com/400x600/45B7D1/FFFFFF?text=웃음탐지+후보3",
        "https://via.placeholder.com/400x600/96CEB4/FFFFFF?text=웃음탐지+후보4",
        "https://via.placeholder.com/400x600/FFEAA7/FFFFFF?text=웃음탐지+후보5",
        "https://via.placeholder.com/400x600/DDA0DD/FFFFFF?text=웃음탐지+후보6",
        "https://via.placeholder.com/400x600/98D8C8/FFFFFF?text=웃음탐지+후보7",
        "https://via.placeholder.com/400x600/F7DC6F/FFFFFF?text=웃음탐지+후보8"
      ]
    }
  }
}

export const getMockSmileFinal = (_photobookId: string): SmileFinalResponse => {
  return {
    httpStatus: {
      error: false,
      is4xxClientError: false,
      is5xxServerError: false,
      is1xxInformational: false,
      is2xxSuccessful: true,
      is3xxRedirection: false
    },
    isSuccess: true,
    message: "웃음탐지 최종 이미지를 성공적으로 조회했습니다.",
    code: 200,
    result: [
      {
        finalImageUrl: "https://via.placeholder.com/400x600/FF6B6B/FFFFFF?text=윈터+최종+웃음",
        artistUuid: "artist-uuid-1",
        artistName: "윈터"
      },
      {
        finalImageUrl: "https://via.placeholder.com/400x600/4ECDC4/FFFFFF?text=카리나+최종+웃음",
        artistUuid: "artist-uuid-2",
        artistName: "카리나"
      },
      {
        finalImageUrl: "https://via.placeholder.com/400x600/45B7D1/FFFFFF?text=지젤+최종+웃음",
        artistUuid: "artist-uuid-3",
        artistName: "지젤"
      },
      {
        finalImageUrl: "https://via.placeholder.com/400x600/96CEB4/FFFFFF?text=닝닝+최종+웃음",
        artistUuid: "artist-uuid-4",
        artistName: "닝닝"
      }
    ]
  }
} 
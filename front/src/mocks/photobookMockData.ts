import type { Photobook, Member } from '@/types/photobook'
import type { 
  SmileStatusResponse, 
  SmileCandidatesResponse, 
  SmileFinalResponse,
  SmileSelectionResponse,
  SmileStatusUpdateResponse
} from '@/types/photobook'

// SVG 데이터 URI 생성 유틸 (외부 네트워크 없이 사용 가능)
const svgDataUri = (width: number, height: number, bg: string, fg: string, text: string) => {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'>\n  <rect width='100%' height='100%' fill='${bg}'/>\n  <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='${fg}' font-family='sans-serif' font-size='28'>${text}</text>\n</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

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
          url: svgDataUri(400, 600, '#FF6B6B', '#FFFFFF', '윈터 사진1'),
          memberId: '1',
          timestamp: '2024-01-15T10:30:00Z'
        },
        {
          id: '2',
          url: svgDataUri(400, 600, '#4ECDC4', '#FFFFFF', '윈터 사진2'),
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
          url: svgDataUri(400, 600, '#45B7D1', '#FFFFFF', '카리나 사진1'),
          memberId: '2',
          timestamp: '2024-01-15T10:40:00Z'
        },
        {
          id: '4',
          url: svgDataUri(400, 600, '#96CEB4', '#FFFFFF', '카리나 사진2'),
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
          url: svgDataUri(400, 600, '#FFEAA7', '#000000', '지젤 사진1'),
          memberId: '3',
          timestamp: '2024-01-15T10:50:00Z'
        },
        {
          id: '6',
          url: svgDataUri(400, 600, '#DDA0DD', '#000000', '지젤 사진2'),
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
          url: svgDataUri(400, 600, '#98D8C8', '#000000', '닝닝 사진1'),
          memberId: '4',
          timestamp: '2024-01-15T11:00:00Z'
        },
        {
          id: '8',
          url: svgDataUri(400, 600, '#F7DC6F', '#000000', '닝닝 사진2'),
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
    coverImage: svgDataUri(400, 600, '#333333', '#FFFFFF', '커버'),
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
          url: svgDataUri(400, 600, '#FF6B6B', '#FFFFFF', '윈터 스크립트'),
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
          url: svgDataUri(400, 600, '#4ECDC4', '#FFFFFF', '카리나 스크립트'),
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
    coverImage: svgDataUri(400, 600, '#222222', '#FFFFFF', '스크립트 커버'),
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
  // 랜덤하게 완료/미완료 반환 (개발 테스트용)
  const isCompleted = Math.random() > 0.5
  
  if (isCompleted) {
    // 완료된 경우: 결과 배열에 데이터 포함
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
      message: "웃음탐지가 완료되었습니다.",
      code: 200,
      result: [
        {
          finalImageUrl: svgDataUri(400, 600, '#FF6B6B', '#FFFFFF', '윈터 최종 웃음'),
          artistUuid: "artist-uuid-1",
          artistName: "윈터"
        },
        {
          finalImageUrl: svgDataUri(400, 600, '#4ECDC4', '#FFFFFF', '카리나 최종 웃음'),
          artistUuid: "artist-uuid-2",
          artistName: "카리나"
        },
        {
          finalImageUrl: svgDataUri(400, 600, '#45B7D1', '#FFFFFF', '지젤 최종 웃음'),
          artistUuid: "artist-uuid-3",
          artistName: "지젤"
        },
        {
          finalImageUrl: svgDataUri(400, 600, '#96CEB4', '#FFFFFF', '닝닝 최종 웃음'),
          artistUuid: "artist-uuid-4",
          artistName: "닝닝"
        }
      ]
    }
  } else {
    // 미완료된 경우: 빈 배열 반환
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
      message: "웃음탐지가 완료되지 않았습니다.",
      code: 200,
      result: []
    }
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
        svgDataUri(400, 600, '#FF6B6B', '#FFFFFF', '후보1'),
        svgDataUri(400, 600, '#4ECDC4', '#FFFFFF', '후보2'),
        svgDataUri(400, 600, '#45B7D1', '#FFFFFF', '후보3'),
        svgDataUri(400, 600, '#96CEB4', '#FFFFFF', '후보4'),
        svgDataUri(400, 600, '#FFEAA7', '#000000', '후보5'),
        svgDataUri(400, 600, '#DDA0DD', '#000000', '후보6'),
        svgDataUri(400, 600, '#98D8C8', '#000000', '후보7'),
        svgDataUri(400, 600, '#F7DC6F', '#000000', '후보8')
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
        finalImageUrl: svgDataUri(400, 600, '#FF6B6B', '#FFFFFF', '윈터 최종 웃음'),
        artistUuid: "artist-uuid-1",
        artistName: "윈터"
      },
      {
        finalImageUrl: svgDataUri(400, 600, '#4ECDC4', '#FFFFFF', '카리나 최종 웃음'),
        artistUuid: "artist-uuid-2",
        artistName: "카리나"
      },
      {
        finalImageUrl: svgDataUri(400, 600, '#45B7D1', '#FFFFFF', '지젤 최종 웃음'),
        artistUuid: "artist-uuid-3",
        artistName: "지젤"
      },
      {
        finalImageUrl: svgDataUri(400, 600, '#96CEB4', '#FFFFFF', '닝닝 최종 웃음'),
        artistUuid: "artist-uuid-4",
        artistName: "닝닝"
      }
    ]
  }
} 

// 웃음탐지 선택 저장 목업 데이터
export const getMockSmileSelection = (_photobookId: string, _selectedImages: string[], artistUuid: string): SmileSelectionResponse => {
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
    message: "웃음탐지 선택이 성공적으로 저장되었습니다.",
    code: 200,
    result: [
      {
        finalImageUrl: svgDataUri(400, 600, '#666666', '#FFFFFF', '선택된 웃음 이미지'),
        artistUuid: artistUuid,
        artistName: "아티스트"
      }
    ]
  }
}

// 웃음탐지 상태 변경 목업 데이터
export const getMockSmileStatusUpdate = (_photobookId: string): SmileStatusUpdateResponse => {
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
    message: "웃음탐지 상태가 성공적으로 완료로 변경되었습니다.",
    code: 200,
    result: {}
  }
} 
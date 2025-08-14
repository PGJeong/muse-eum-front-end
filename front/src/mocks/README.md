# 목데이터 사용 가이드

## 개요
백엔드 데이터가 없을 때 프론트엔드 개발을 위해 목데이터를 사용할 수 있습니다.

## 사용 방법

### 1. 포토북 상세 페이지 목데이터
```typescript
import { getMockPhotobookData } from '@/mocks/photobookMockData'

// 개발 환경에서만 목데이터 사용
if (import.meta.env.DEV) {
  const mockData = getMockPhotobookData('16')
  // mockData.data를 사용하여 포토북 정보 표시
}
```

### 2. 스크립트 페이지 목데이터
```typescript
import { getMockScriptData } from '@/mocks/photobookMockData'

// 개발 환경에서만 목데이터 사용
if (import.meta.env.DEV) {
  const mockData = getMockScriptData('16')
  // mockData.data를 사용하여 스크립트 정보 표시
}
```

## 목데이터 구조

### Photobook 타입
```typescript
interface Photobook {
  id: string
  title: string
  artist: string
  coverImage: string
  eventName: string
  releaseDate: string
  members?: string[]
  smileDetectionCompleted?: boolean
}
```

### Member 타입
```typescript
interface Member {
  id: string
  name: string
  photos: Photo[]
  smileDetectionPhotos?: Photo[]
  realtimePhotos?: Photo[]
  videoUrl?: string
}
```

### Photo 타입
```typescript
interface Photo {
  id: string
  url: string
  memberId: string
  timestamp: string
}
```

## 주의사항

1. **개발 환경에서만 사용**: `import.meta.env.DEV`를 확인하여 개발 환경에서만 목데이터를 사용하세요.
2. **기존 로직 유지**: 목데이터 사용 시 기존 API 호출 로직을 변경하지 마세요.
3. **타입 일치**: 목데이터는 실제 API 응답 타입과 일치해야 합니다.

## 개발 배너 표시

목데이터를 사용할 때는 사용자에게 개발 모드임을 알리는 배너를 표시하는 것이 좋습니다:

```typescript
{import.meta.env.DEV && (
  <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4">
    <p className="font-bold">개발 모드</p>
    <p>현재 목데이터를 사용하고 있습니다.</p>
  </div>
)}
``` 
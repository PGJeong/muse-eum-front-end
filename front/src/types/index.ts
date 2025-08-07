// ========================================
// Manager Chat 관련 타입
// ========================================
export * from './chat';

// ========================================
// Legacy Chat 관련 타입 (기존 useChat 훅용)
// ========================================
export interface LegacyChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export interface ChatHookReturn {
  chatMessage: string;
  messages: LegacyChatMessage[];
  setChatMessage: (message: string) => void;
  sendMessage: () => void;
  addMessage: (text: string, isUser?: boolean) => void;
  clearMessages: () => void;
}
  
  // ========================================
  // Camera 관련 타입
  // ========================================
  export interface CameraConfig {
    video?: {
      width?: { ideal: number };
      height?: { ideal: number };
      facingMode?: 'user' | 'environment';
    };
    audio?: boolean;
  }
  
  export interface CameraHookReturn {
    // 상태
    stream: MediaStream | null;
    isOn: boolean;
    error: string | null;
    isLoading: boolean;
    
    // 참조
    videoRef: React.RefObject<HTMLVideoElement>;
    
    // 액션
    startCamera: () => Promise<void>;
    stopCamera: () => void;
    toggleCamera: () => Promise<void>;
    takeScreenshot: () => string | null;
    
    // 유틸리티
    clearError: () => void;
    
    // 스트림 정보
    isReady: boolean;
    hasVideo: boolean;
    hasAudio: boolean;
  }
  
  // ========================================
  // WaitingRoom Store 관련 타입
  // ========================================
  export interface WaitingRoomState {
    // 기본 상태
    micOn: boolean;
    camOn: boolean;
    translationOn: boolean;
    sidebarOpen: boolean;
    photoModeOpen: boolean;
    currentPhotoIndex: number;
    
    // 카메라 스트림
    stream: MediaStream | null;
    
    // Actions
    setMicOn: (value: boolean) => void;
    setCamOn: (value: boolean) => void;
    setTranslationOn: (value: boolean) => void;
    setSidebarOpen: (value: boolean) => void;
    setPhotoModeOpen: (value: boolean) => void;
    setCurrentPhotoIndex: (value: number) => void;
    setStream: (stream: MediaStream | null) => void;
    
    // 복합 액션
    toggleCamera: () => Promise<void>;
    resetPhotoMode: () => void;
  }
  
  // ========================================
  // Script 관련 타입
  // ========================================
  export interface ScriptItem {
    id: string;
    title: string;
    content: string;
    category: 'artist' | 'current' | 'guide';
    timestamp?: Date;
  }
  
  export interface ScriptSection {
    title: string;
    items: ScriptItem[];
  }
  
  // ========================================
  // Photo Mode 관련 타입
  // ========================================
  export interface PhotoFrame {
    artistCam: string; // base64 이미지 데이터
    fanCam: string;    // base64 이미지 데이터
    timestamp: Date;
  }
  
  export interface PhotoSession {
    id: string;
    frames: PhotoFrame[];
    maxFrames: number;
    isComplete: boolean;
    createdAt: Date;
  }
  
  // ========================================
  // Event 관련 타입
  // ========================================
  export interface EventInfo {
    id: string;
    title: string;
    date: string;
    artist: string;
    description?: string;
  }
  
  export interface WaitingInfo {
    entryNumber: number;
    totalParticipants: number;
    remainingWaitlist: number;
    estimatedWaitTime: number; // 분 단위
  }
  
  // ========================================
  // UI 컴포넌트 Props 타입
  // ========================================
  export interface HeaderProps {
    eventInfo?: EventInfo;
    waitingInfo?: WaitingInfo;
  }
  
  export interface VideoSectionProps {
    artistImageSrc?: string;
    showSubtitles?: boolean;
  }
  
  export interface SidebarProps {
    width?: number;
    scripts?: ScriptSection[];
  }
  
  export interface ControlBarProps {
    onServiceInfo?: () => void;
  }
  
  export interface PhotoModeModalProps {
    maxPhotos?: number;
  }
  
  // ========================================
  // API 관련 타입
  // ========================================
  export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    timestamp: string;
  }
  
  export interface WaitingRoomApiResponse extends ApiResponse {
    data: {
      eventInfo: EventInfo;
      waitingInfo: WaitingInfo;
      scripts: ScriptSection[];
    };
  }
  
  // ========================================
  // 에러 관련 타입
  // ========================================
  export interface AppError {
    code: string;
    message: string;
    details?: any;
    timestamp: Date;
  }
  
  export type ErrorType = 
    | 'CAMERA_ERROR'
    | 'PERMISSION_DENIED' 
    | 'NETWORK_ERROR'
    | 'VALIDATION_ERROR'
    | 'UNKNOWN_ERROR';
  
  // ========================================
  // 유틸리티 타입
  // ========================================
  export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
  
  export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = 
    Pick<T, Exclude<keyof T, Keys>> & 
    {
      [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
    }[Keys];
  
  // ========================================
  // 환경/설정 관련 타입
  // ========================================
  export interface AppConfig {
    apiBaseUrl: string;
    wsUrl: string;
    maxPhotoCount: number;
    cameraConfig: CameraConfig;
    debugMode: boolean;
  }
  
  // ========================================
  // 이벤트 핸들러 타입
  // ========================================
  export type EventHandler<T = any> = (event: T) => void;
  export type AsyncEventHandler<T = any> = (event: T) => Promise<void>;
  
  // ========================================
  // React 관련 확장 타입
  // ========================================
  export interface ComponentWithChildren {
    children?: React.ReactNode;
  }
  
  export interface StyledComponentProps {
    className?: string;
    style?: React.CSSProperties;
  }
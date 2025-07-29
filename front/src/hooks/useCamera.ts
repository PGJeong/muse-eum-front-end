import { useState, useEffect, useRef } from 'react';

export interface CameraConfig {
  video?: {
    width?: { ideal: number };
    height?: { ideal: number };
    facingMode?: 'user' | 'environment';
  };
  audio?: boolean;
}

export const useCamera = (config: CameraConfig = {}) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isOn, setIsOn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const defaultConfig: CameraConfig = {
    video: {
      width: { ideal: 640 },
      height: { ideal: 480 },
      facingMode: 'user'
    },
    audio: false,
    ...config
  };

  // 카메라 시작
  const startCamera = async () => {
    if (isOn && stream) return; // 이미 켜져있으면 리턴
    
    setIsLoading(true);
    setError(null);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia(defaultConfig);
      setStream(mediaStream);
      setIsOn(true);
      
      // 비디오 요소에 스트림 연결
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        // 약간의 지연 후 재생 시도
        setTimeout(() => {
          videoRef.current?.play().catch(console.error);
        }, 100);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '카메라 접근 중 오류가 발생했습니다.';
      setError(errorMessage);
      setIsOn(false);
      console.error('카메라 접근 오류:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 카메라 정지
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
      });
      setStream(null);
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    setIsOn(false);
    setError(null);
  };

  // 카메라 토글
  const toggleCamera = async () => {
    if (isOn) {
      stopCamera();
    } else {
      await startCamera();
    }
  };

  // 스크린샷 촬영
  const takeScreenshot = (): string | null => {
    if (!videoRef.current || !stream) {
      console.warn('카메라가 준비되지 않았습니다.');
      return null;
    }

    const canvas = document.createElement('canvas');
    const video = videoRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('Canvas context를 가져올 수 없습니다.');
      return null;
    }
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  };

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // 스트림이 변경될 때 비디오 요소 업데이트
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(console.error);
    }
  }, [stream]);

  return {
    // 상태
    stream,
    isOn,
    error,
    isLoading,
    
    // 참조
    videoRef,
    
    // 액션
    startCamera,
    stopCamera,
    toggleCamera,
    takeScreenshot,
    
    // 유틸리티
    clearError: () => setError(null),
    
    // 스트림 정보
    isReady: !!(stream && videoRef.current),
    hasVideo: !!stream?.getVideoTracks().length,
    hasAudio: !!stream?.getAudioTracks().length,
  };
};
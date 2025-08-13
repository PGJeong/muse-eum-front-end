import { useEffect, useRef, useState, useCallback } from 'react';
import { smileDetectionService } from '../services/smileDetectionService';
import { photoCaptureService } from '../services/photoCaptureService';
import { useVideoRoomStore } from '../store/useVideoRoomStore';

interface UseSmileDetectionOptions {
  enabled?: boolean;
  onCaptureSuccess?: (blob: Blob) => void;
  onCaptureError?: (error: Error) => void;
}

export const useSmileDetection = (options: UseSmileDetectionOptions = {}) => {
  const { enabled = false, onCaptureSuccess, onCaptureError } = options;
  const [isDetecting, setIsDetecting] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [captureCount, setCaptureCount] = useState(0);
  const [lastCaptureTime, setLastCaptureTime] = useState<Date | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  
  const artistVideoRef = useRef<HTMLVideoElement | null>(null);
  const fanVideoRef = useRef<HTMLVideoElement | null>(null);
  
  const { stream } = useVideoRoomStore();

  // 모델 로드
  useEffect(() => {
    const loadModels = async () => {
      try {
        await smileDetectionService.loadModels();
        setIsModelLoaded(true);
        console.log('Smile detection models loaded');
      } catch (error) {
        console.error('Failed to load smile detection models:', error);
      }
    };

    loadModels();

    return () => {
      smileDetectionService.dispose();
    };
  }, []);

  // 웃음 감지 시 캡처 처리
  const handleSmileDetected = useCallback(async () => {
    if (isCapturing) return;
    
    const artistVideo = artistVideoRef.current;
    const fanVideo = fanVideoRef.current;
    
    if (!artistVideo || !fanVideo) {
      console.error('Video elements not found');
      return;
    }

    setIsCapturing(true);
    
    try {
      // 시각적 피드백 (플래시 효과)
      const flashOverlay = document.createElement('div');
      flashOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background-color: white;
        opacity: 0.8;
        z-index: 9999;
        pointer-events: none;
        animation: flash 0.3s ease-out;
      `;
      
      // 애니메이션 CSS 추가
      const style = document.createElement('style');
      style.textContent = `
        @keyframes flash {
          from { opacity: 0.8; }
          to { opacity: 0; }
        }
      `;
      document.head.appendChild(style);
      document.body.appendChild(flashOverlay);
      
      // 플래시 효과 제거
      setTimeout(() => {
        flashOverlay.remove();
        style.remove();
      }, 300);

      // 사진 캡처 및 합성
      const blob = await photoCaptureService.captureAndCombine(
        artistVideo,
        fanVideo,
        { singleWidth: 640, singleHeight: 480 }
      );

      if (blob) {
        setCaptureCount(prev => prev + 1);
        setLastCaptureTime(new Date());
        
        if (onCaptureSuccess) {
          onCaptureSuccess(blob);
        }
        
        console.log('Photo captured successfully!');
      }
    } catch (error) {
      console.error('Failed to capture photo:', error);
      if (onCaptureError) {
        onCaptureError(error as Error);
      }
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, onCaptureSuccess, onCaptureError]);

  // 웃음 감지 시작/중지
  useEffect(() => {
    if (!enabled || !isModelLoaded || !artistVideoRef.current) {
      if (isDetecting) {
        smileDetectionService.stopDetection();
        setIsDetecting(false);
      }
      return;
    }

    smileDetectionService.startDetection(
      artistVideoRef.current,
      handleSmileDetected
    );
    setIsDetecting(true);

    return () => {
      smileDetectionService.stopDetection();
      setIsDetecting(false);
    };
  }, [enabled, isModelLoaded, handleSmileDetected]);

  // 비디오 요소 등록 함수
  const registerArtistVideo = useCallback((video: HTMLVideoElement | null) => {
    artistVideoRef.current = video;
  }, []);

  const registerFanVideo = useCallback((video: HTMLVideoElement | null) => {
    fanVideoRef.current = video;
  }, []);

  // 설정 업데이트 함수
  const updateSettings = useCallback((settings: {
    smileThreshold?: number;
    captureCooldown?: number;
    detectionInterval?: number;
  }) => {
    smileDetectionService.updateSettings(settings);
  }, []);

  // 수동 캡처 함수
  const captureManually = useCallback(async () => {
    if (!artistVideoRef.current || !fanVideoRef.current) {
      console.error('Video elements not found for manual capture');
      return null;
    }

    try {
      const blob = await photoCaptureService.captureAndCombine(
        artistVideoRef.current,
        fanVideoRef.current,
        { singleWidth: 640, singleHeight: 480 }
      );
      
      if (blob) {
        setCaptureCount(prev => prev + 1);
        setLastCaptureTime(new Date());
      }
      
      return blob;
    } catch (error) {
      console.error('Manual capture failed:', error);
      return null;
    }
  }, []);

  return {
    isDetecting,
    isModelLoaded,
    captureCount,
    lastCaptureTime,
    isCapturing,
    registerArtistVideo,
    registerFanVideo,
    updateSettings,
    captureManually,
  };
};
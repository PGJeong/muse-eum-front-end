import * as faceapi from 'face-api.js';

export class SmileDetectionService {
  private isModelLoaded = false;
  private isDetecting = false;
  private detectionInterval: NodeJS.Timeout | null = null;
  private lastCaptureTime = 0;
  private readonly CAPTURE_COOLDOWN = 3000; // 3초 쿨다운
  private readonly SMILE_THRESHOLD = 0.7; // 웃음 감지 임계값
  private readonly DETECTION_INTERVAL = 1000; // 1초마다 감지

  constructor() {}

  // 모델 로드
  async loadModels(): Promise<void> {
    if (this.isModelLoaded) return;

    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceExpressionNet.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models')
      ]);
      this.isModelLoaded = true;
      console.log('Face-api.js models loaded successfully');
    } catch (error) {
      console.error('Failed to load face-api.js models:', error);
      throw error;
    }
  }

  // 웃음 감지 시작
  startDetection(
    videoElement: HTMLVideoElement,
    onSmileDetected: () => void
  ): void {
    if (!this.isModelLoaded) {
      console.error('Models not loaded. Call loadModels() first.');
      return;
    }

    if (this.isDetecting) {
      console.warn('Detection already running');
      return;
    }

    this.isDetecting = true;
    
    this.detectionInterval = setInterval(async () => {
      if (!videoElement.videoWidth || !videoElement.videoHeight) {
        return; // 비디오가 아직 로드되지 않음
      }

      try {
        const detection = await faceapi
          .detectSingleFace(videoElement, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();

        if (detection && detection.expressions) {
          const happinessScore = detection.expressions.happy;
          
          // 웃음 감지 및 쿨다운 체크
          if (happinessScore > this.SMILE_THRESHOLD) {
            const currentTime = Date.now();
            if (currentTime - this.lastCaptureTime >= this.CAPTURE_COOLDOWN) {
              console.log(`Smile detected! Happiness score: ${happinessScore}`);
              this.lastCaptureTime = currentTime;
              onSmileDetected();
            }
          }
        }
      } catch (error) {
        console.error('Error during face detection:', error);
      }
    }, this.DETECTION_INTERVAL);
  }

  // 웃음 감지 중지
  stopDetection(): void {
    if (this.detectionInterval) {
      clearInterval(this.detectionInterval);
      this.detectionInterval = null;
    }
    this.isDetecting = false;
  }

  // 감지 중인지 확인
  isCurrentlyDetecting(): boolean {
    return this.isDetecting;
  }

  // 설정 업데이트
  updateSettings(settings: {
    smileThreshold?: number;
    captureCooldown?: number;
    detectionInterval?: number;
  }): void {
    if (settings.smileThreshold !== undefined) {
      this.SMILE_THRESHOLD = settings.smileThreshold;
    }
    if (settings.captureCooldown !== undefined) {
      this.CAPTURE_COOLDOWN = settings.captureCooldown;
    }
    if (settings.detectionInterval !== undefined) {
      this.DETECTION_INTERVAL = settings.detectionInterval;
      // 감지 중이면 재시작
      if (this.isDetecting) {
        const videoElement = this.detectionInterval ? 
          (this.detectionInterval as any).videoElement : null;
        const callback = this.detectionInterval ? 
          (this.detectionInterval as any).callback : null;
        if (videoElement && callback) {
          this.stopDetection();
          this.startDetection(videoElement, callback);
        }
      }
    }
  }

  // 리소스 정리
  dispose(): void {
    this.stopDetection();
  }
}

// 싱글톤 인스턴스
export const smileDetectionService = new SmileDetectionService();
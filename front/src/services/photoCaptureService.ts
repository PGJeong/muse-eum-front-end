export class PhotoCaptureService {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;

  constructor() {
    this.initCanvas();
  }

  private initCanvas(): void {
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
  }

  // 비디오 요소를 캡처하여 이미지 데이터 반환
  private captureVideoFrame(
    videoElement: HTMLVideoElement,
    width: number,
    height: number
  ): ImageData | null {
    if (!this.canvas || !this.ctx) {
      console.error('Canvas not initialized');
      return null;
    }

    // 캔버스 크기 설정
    this.canvas.width = width;
    this.canvas.height = height;

    // 비디오 프레임을 캔버스에 그리기
    this.ctx.drawImage(videoElement, 0, 0, width, height);

    // 이미지 데이터 반환
    return this.ctx.getImageData(0, 0, width, height);
  }

  // 두 비디오를 캡처하고 좌우로 합성
  async captureAndCombine(
    artistVideo: HTMLVideoElement,
    fanVideo: HTMLVideoElement,
    options: {
      singleWidth?: number;
      singleHeight?: number;
    } = {}
  ): Promise<Blob | null> {
    const singleWidth = options.singleWidth || 640;
    const singleHeight = options.singleHeight || 480;
    const combinedWidth = singleWidth * 2;
    const combinedHeight = singleHeight;

    try {
      // 합성용 캔버스 생성
      const combinedCanvas = document.createElement('canvas');
      combinedCanvas.width = combinedWidth;
      combinedCanvas.height = combinedHeight;
      const combinedCtx = combinedCanvas.getContext('2d');

      if (!combinedCtx) {
        console.error('Failed to get canvas context');
        return null;
      }

      // 배경을 흰색으로 채우기 (선택사항)
      combinedCtx.fillStyle = '#ffffff';
      combinedCtx.fillRect(0, 0, combinedWidth, combinedHeight);

      // 아티스트 비디오를 왼쪽에 그리기
      combinedCtx.drawImage(
        artistVideo,
        0, 0,
        artistVideo.videoWidth, artistVideo.videoHeight,
        0, 0,
        singleWidth, singleHeight
      );

      // 팬 비디오를 오른쪽에 그리기
      combinedCtx.drawImage(
        fanVideo,
        0, 0,
        fanVideo.videoWidth, fanVideo.videoHeight,
        singleWidth, 0,
        singleWidth, singleHeight
      );

      // Blob으로 변환
      return new Promise((resolve) => {
        combinedCanvas.toBlob(
          (blob) => {
            resolve(blob);
          },
          'image/jpeg',
          0.95 // JPEG 품질 (0.95 = 95%)
        );
      });
    } catch (error) {
      console.error('Error capturing and combining videos:', error);
      return null;
    }
  }

  // Base64 문자열로 변환
  async captureAndCombineAsBase64(
    artistVideo: HTMLVideoElement,
    fanVideo: HTMLVideoElement,
    options?: {
      singleWidth?: number;
      singleHeight?: number;
    }
  ): Promise<string | null> {
    const blob = await this.captureAndCombine(artistVideo, fanVideo, options);
    if (!blob) return null;

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.readAsDataURL(blob);
    });
  }

  // FormData 생성 (서버 전송용)
  async createFormData(
    artistVideo: HTMLVideoElement,
    fanVideo: HTMLVideoElement,
    additionalData?: Record<string, any>
  ): Promise<FormData | null> {
    const blob = await this.captureAndCombine(artistVideo, fanVideo);
    if (!blob) return null;

    const formData = new FormData();
    const timestamp = Date.now();
    const filename = `smile_capture_${timestamp}.jpg`;
    
    formData.append('photo', blob, filename);
    formData.append('timestamp', timestamp.toString());
    
    // 추가 데이터가 있으면 포함
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, value.toString());
      });
    }

    return formData;
  }

  // 로컬 다운로드 (테스트용)
  downloadCapturedPhoto(blob: Blob, filename?: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `smile_capture_${Date.now()}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // 리소스 정리
  dispose(): void {
    this.canvas = null;
    this.ctx = null;
  }
}

// 싱글톤 인스턴스
export const photoCaptureService = new PhotoCaptureService();
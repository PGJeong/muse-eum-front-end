import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import cameraIcon from '../../../assets/camera.png'
import { useVideoRoomStore } from '../../../store/useVideoRoomStore'
import { useArtistVideoRoomStore } from '../../../store/useArtistVideoRoomStore'
import { eventAPI } from '../../../api/event'
import { Subscriber } from 'openvidu-browser'

interface PhotoModeModalProps {
  camOn: boolean
  stream: MediaStream | null
  currentPhotoIndex: number
  setCurrentPhotoIndex: (index: number) => void
  resetPhotoMode: () => void
}

// 사진 설정값 (화면 프레임 비율에 맞게 수정)
const PHOTO_CONFIG = {
  CANVAS_WIDTH: 600,      // 전체 캔버스 너비
  CANVAS_HEIGHT: 400,     // 전체 캔버스 높이 (300 → 400으로 수정)
  FRAME_WIDTH: 300,       // 각 프레임 너비
  FRAME_HEIGHT: 400,      // 각 프레임 높이 (300 → 400으로 수정)
  GAP: 0,                 // 프레임 간격
  BORDER_WIDTH: 2,        // 테두리 두께
  QUALITY: 0.95           // JPEG 품질
}

const PhotoModeModal: React.FC<PhotoModeModalProps> = ({
  camOn,
  stream,
  currentPhotoIndex,
  setCurrentPhotoIndex,
  resetPhotoMode,
}) => {
  // 공통 버튼 스타일 (ControlBar와 동일)
  const baseButtonStyle: React.CSSProperties = {
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '12px 20px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500',
    transition: 'all 0.15s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    letterSpacing: '0.3px',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
  }
  const location = useLocation()
  const { eventId } = useParams<{ eventId: string }>()
  const artistVideoRef = useRef<HTMLVideoElement>(null)
  const fanVideoRef = useRef<HTMLVideoElement>(null)
  const frameRef = useRef<HTMLDivElement>(null) // 프레임 전체 DOM 요소
  
  // 현재 페이지에 따라 올바른 스토어 사용
  const isFanPage = location.pathname.startsWith('/video-room')
  const isWaitingRoom = location.pathname.startsWith('/waiting-room')
  const fanStore = useVideoRoomStore()
  const artistStore = useArtistVideoRoomStore()
  const currentStore = isFanPage ? fanStore : artistStore
  const { session } = currentStore
  
  // 상대방 subscriber 상태
  const [otherParticipantSubscriber, setOtherParticipantSubscriber] = useState<Subscriber | null>(null)
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([])
  const [photobookId, setPhotobookId] = useState<number | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  
  // 포토북 정보 조회
  useEffect(() => {
    const fetchPhotobookInfo = async () => {
      if (!eventId) return
      
      try {
        const response = await eventAPI.getPhotobookByEventId(parseInt(eventId, 10))
        if (response.isSuccess && response.result) {
          setPhotobookId(response.result)
          console.log('포토북 ID 조회 성공:', response.result)
        }
      } catch (error) {
        console.error('포토북 정보 조회 실패:', error)
        // 포토북 조회 실패해도 모달은 열리도록 함
      }
    }
    
    fetchPhotobookInfo()
  }, [eventId])
  
  // OpenVidu 세션에서 상대방 스트림 구독
  useEffect(() => {
    if (!session) return
    
    const handleStreamCreated = (event: any) => {
      // 자신의 스트림이 아닌 경우에만 구독
      if (event.stream.connection.connectionId !== session.connection?.connectionId) {
        try {
          const subscriber = session.subscribe(event.stream, undefined)
          setOtherParticipantSubscriber(subscriber)
          console.log('PhotoModeModal - 상대방 스트림 구독 성공')
        } catch (error) {
          console.error('PhotoModeModal - 스트림 구독 실패:', error)
        }
      }
    }
    
    const handleStreamDestroyed = (event: any) => {
      if (event.stream.connection.connectionId !== session.connection?.connectionId) {
        setOtherParticipantSubscriber(null)
      }
    }
    
    session.on('streamCreated', handleStreamCreated)
    session.on('streamDestroyed', handleStreamDestroyed)
    
    // 이미 존재하는 스트림 확인
    session.remoteConnections.forEach((connection: any) => {
      if (connection.stream) {
        handleStreamCreated({ stream: connection.stream })
      }
    })
    
    return () => {
      session.off('streamCreated', handleStreamCreated)
      session.off('streamDestroyed', handleStreamDestroyed)
    }
  }, [session])
  
  // subscriber를 아티스트 비디오 엘리먼트에 연결
  useEffect(() => {
    const videoElement = artistVideoRef.current
    if (!videoElement || !otherParticipantSubscriber) return
    
    try {
      otherParticipantSubscriber.addVideoElement(videoElement)
      console.log('PhotoModeModal - 아티스트 비디오 연결됨')
    } catch (error) {
      console.error('PhotoModeModal - 아티스트 비디오 연결 실패:', error)
    }
  }, [otherParticipantSubscriber])
  
  // 스페이스바 키보드 이벤트 처리
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // 스페이스바를 누르고, 다른 입력 필드에 포커스가 없을 때
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault() // 스페이스바 기본 동작(스크롤) 방지
        handleTakePhoto()
      }
    }
    
    document.addEventListener('keydown', handleKeyPress)
    
    return () => {
      document.removeEventListener('keydown', handleKeyPress)
    }
  }, [currentPhotoIndex]) // currentPhotoIndex를 의존성에 추가

  // 원본 비디오에서 objectFit: 'cover'에 맞는 영역을 자르기 위한 계산 함수
  const calculateSourceCropArea = (videoElement: HTMLVideoElement, containerWidth: number, containerHeight: number) => {
    const videoWidth = videoElement.videoWidth
    const videoHeight = videoElement.videoHeight
    
    if (!videoWidth || !videoHeight) {
      return { 
        sourceX: 0, 
        sourceY: 0, 
        sourceWidth: videoWidth || containerWidth, 
        sourceHeight: videoHeight || containerHeight 
      }
    }
    
    const containerRatio = containerWidth / containerHeight
    const videoRatio = videoWidth / videoHeight
    
    let sourceX, sourceY, sourceWidth, sourceHeight
    
    if (videoRatio > containerRatio) {
      // 비디오가 더 넓은 경우 - 세로를 기준으로 하고 좌우를 자르기
      sourceHeight = videoHeight
      sourceWidth = sourceHeight * containerRatio  // 컴테이너 비율에 맞는 너비
      sourceX = (videoWidth - sourceWidth) / 2     // 중앙에서 자르기
      sourceY = 0
    } else {
      // 비디오가 더 높은 경우 - 가로를 기준으로 하고 상하를 자르기
      sourceWidth = videoWidth
      sourceHeight = sourceWidth / containerRatio  // 컴테이너 비율에 맞는 높이
      sourceX = 0
      sourceY = (videoHeight - sourceHeight) / 2   // 중앙에서 자르기
    }
    
    return {
      sourceX: Math.max(0, sourceX),
      sourceY: Math.max(0, sourceY),
      sourceWidth: Math.min(sourceWidth, videoWidth),
      sourceHeight: Math.min(sourceHeight, videoHeight)
    }
  }

  // 사진을 서버로 업로드하는 함수
  const uploadPhotoToServer = async (photoDataUrl: string) => {
    try {
      // photobookId가 없으면 업로드 건너뛰기
      if (!photobookId) {
        console.warn('포토북 ID가 없어 업로드를 건너뜁니다.')
        return
      }
      
      setIsUploading(true)
      setUploadError(null)
      
      // dataURL을 Blob으로 변환
      const response = await fetch(photoDataUrl)
      const blob = await response.blob()
      
      // sessionStorage에서 artistUuid 가져오기
      const artistUuid = sessionStorage.getItem('currentArtistUuid') || ''
      
      if (!artistUuid) {
        console.warn('artistUuid를 찾을 수 없습니다. 업로드를 건너뜁니다.')
        return
      }
      
      console.log('사진 업로드 시작:', { photobookId, artistUuid })
      
      // API 호출
      await eventAPI.uploadPhotobookCapture(photobookId, artistUuid, blob)
      
      console.log('사진 업로드 성공')
    } catch (error) {
      console.error('사진 업로드 실패:', error)
      setUploadError('사진 업로드에 실패했습니다.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleTakePhoto = async () => {
    if (currentPhotoIndex > 5) {
      resetPhotoMode()
      return
    }
    
    const artistVideo = artistVideoRef.current
    const fanVideo = fanVideoRef.current
    
    try {
      // 최종 합성 Canvas 생성
      const finalCanvas = document.createElement('canvas')
      finalCanvas.width = PHOTO_CONFIG.CANVAS_WIDTH // 600
      finalCanvas.height = PHOTO_CONFIG.CANVAS_HEIGHT // 300
      const finalCtx = finalCanvas.getContext('2d')
      
      if (!finalCtx) {
        throw new Error('Canvas context를 생성할 수 없습니다')
      }
      
      // 배경 흰색으로 초기화
      finalCtx.fillStyle = '#fafbfc'
      finalCtx.fillRect(0, 0, PHOTO_CONFIG.CANVAS_WIDTH, PHOTO_CONFIG.CANVAS_HEIGHT)
      
      const frameWidth = PHOTO_CONFIG.FRAME_WIDTH // 300
      const frameHeight = PHOTO_CONFIG.FRAME_HEIGHT // 300
      
      // 왼쪽 비디오 (아티스트 또는 내 캠)
      if (isWaitingRoom) {
        // 대기실: 플레이스홀더
        finalCtx.fillStyle = '#f0f0f0'
        finalCtx.fillRect(0, 0, frameWidth, frameHeight)
        finalCtx.fillStyle = '#666'
        finalCtx.font = '16px Arial'
        finalCtx.textAlign = 'center'
        finalCtx.textBaseline = 'middle'
        finalCtx.fillText('아티스트와의 영상통화 시작 전', frameWidth / 2, frameHeight / 2)
      } else if (isFanPage && otherParticipantSubscriber && artistVideo) {
        // 팬 페이지: 아티스트 비디오
        const cropArea = calculateSourceCropArea(artistVideo, frameWidth, frameHeight)
        finalCtx.drawImage(
          artistVideo,
          cropArea.sourceX, cropArea.sourceY, cropArea.sourceWidth, cropArea.sourceHeight,
          0, 0, frameWidth, frameHeight
        )
        console.log('아티스트 비디오 자르기:', cropArea)
      } else if (!isFanPage && fanVideo && stream) {
        // 아티스트 페이지: 내 비디오
        const cropArea = calculateSourceCropArea(fanVideo, frameWidth, frameHeight)
        finalCtx.drawImage(
          fanVideo,
          cropArea.sourceX, cropArea.sourceY, cropArea.sourceWidth, cropArea.sourceHeight,
          0, 0, frameWidth, frameHeight
        )
        console.log('내 비디오 자르기:', cropArea)
      } else {
        // 연결 대기 상태
        finalCtx.fillStyle = '#f0f0f0'
        finalCtx.fillRect(0, 0, frameWidth, frameHeight)
        finalCtx.fillStyle = '#666'
        finalCtx.font = '16px Arial'
        finalCtx.textAlign = 'center'
        finalCtx.textBaseline = 'middle'
        finalCtx.fillText('상대방을 기다리는 중...', frameWidth / 2, frameHeight / 2)
      }
      
      // 오른쪽 비디오 (팬 캠)
      if ((isWaitingRoom || isFanPage) && fanVideo && stream) {
        // 대기실 또는 팬 페이지: 내 비디오 (모든 곳에서 좌우반전 적용)
        const cropArea = calculateSourceCropArea(fanVideo, frameWidth, frameHeight)
        
        // 좌우반전 복구: 모든 화면에서 일관된 거울 모드 적용
        finalCtx.save()
        finalCtx.translate(frameWidth * 2, 0)
        finalCtx.scale(-1, 1)
        finalCtx.drawImage(
          fanVideo,
          cropArea.sourceX, cropArea.sourceY, cropArea.sourceWidth, cropArea.sourceHeight,
          0, 0, frameWidth, frameHeight
        )
        finalCtx.restore()
        console.log('팬 비디오 자르기 (좌우반전 적용):', cropArea)
      } else if (!isFanPage && !isWaitingRoom && otherParticipantSubscriber && artistVideo) {
        // 아티스트 페이지: 팬 비디오
        const cropArea = calculateSourceCropArea(artistVideo, frameWidth, frameHeight)
        finalCtx.drawImage(
          artistVideo,
          cropArea.sourceX, cropArea.sourceY, cropArea.sourceWidth, cropArea.sourceHeight,
          frameWidth, 0, frameWidth, frameHeight
        )
        console.log('팬 비디오 자르기:', cropArea)
      } else {
        // 기본 상태
        finalCtx.fillStyle = '#cce5ff'
        finalCtx.fillRect(frameWidth, 0, frameWidth, frameHeight)
      }
      
      // 이미지 데이터 추출
      const photoData = finalCanvas.toDataURL('image/jpeg', PHOTO_CONFIG.QUALITY)
      
      // 촬영된 사진 저장
      setCapturedPhotos(prev => [...prev, photoData])
      
      console.log(`사진 ${currentPhotoIndex}장 촬영 완료 (정확한 비디오 영역 캡처)`)
      
      // 서버에 사진 업로드 (비동기로 처리)
      uploadPhotoToServer(photoData)
      
      // 카운터 증가
      setCurrentPhotoIndex(currentPhotoIndex + 1)
      
    } catch (error) {
      console.error('사진 촬영 중 오류:', error)
    }
  }

  const handleCloseModal = () => {
    resetPhotoMode()
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    // 바깥 영역 클릭 시 모달 닫기
    if (e.target === e.currentTarget) {
      handleCloseModal()
    }
  }

  const handleModalClick = (e: React.MouseEvent) => {
    // 모달 내부 클릭 시 이벤트 전파 중단
    e.stopPropagation()
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={handleBackdropClick}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          padding: '32px',
          borderRadius: '12px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          textAlign: 'center',
          minWidth: '700px',
          minHeight: '600px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '24px',
          position: 'relative',
          border: '1px solid #e1e4e8',
        }}
        onClick={handleModalClick}
      >
        {/* 2컷 사진 프레임 (5번 촬영 가능) */}
        <div
          ref={frameRef}
          style={{
            display: 'flex',
            gap: '0',
            width: '600px',
            height: '400px',
            border: '2px solid #31003C',
            padding: '12px',
            backgroundColor: '#fafbfc',
            borderRadius: '8px',
            position: 'relative',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          }}
        >
          {/* 첫 번째 컷 - Artist CAM */}
          <div
            style={{
              flex: 1,
              backgroundColor: '#f6f8fa',
              border: '1px solid #e1e4e8',
              borderRadius: '6px 0 0 6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              color: '#24292f',
              fontWeight: '500',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* 실제 아티스트 비디오 또는 정적 이미지 */}
            {isWaitingRoom ? (
              // 대기실에서는 아티스트 자리에 플레이스홀더 표시
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f0f0f0',
                }}
              >
                <p style={{ margin: 0, fontSize: '13px', color: '#656d76', fontWeight: '500' }}>
                  아티스트와의 영상통화 시작 전
                </p>
              </div>
            ) : isFanPage && otherParticipantSubscriber ? (
              <video
                ref={artistVideoRef}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)', // 아티스트캐 좌우반전 적용
                }}
                autoPlay
                playsInline
                muted
              />
            ) : !isFanPage && camOn && stream ? (
              // 아티스트 페이지에서는 자신의 비디오를 왼쪽에
              <video
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)', // 아티스트캠 좌우반전 적용
                }}
                ref={(video) => {
                  if (video && stream) {
                    video.srcObject = stream
                    video.play().catch(console.error)
                  }
                }}
                autoPlay
                muted
                playsInline
              />
            ) : (
              // 폴백: 연결 대기 상태 표시
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f0f0f0',
                }}
              >
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>👤</div>
                <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>
                  {session ? '상대방을 기다리는 중...' : '연결 대기 중...'}
                </p>
              </div>
            )}
            <div
              style={{
                position: 'absolute',
                bottom: '8px',
                left: '8px',
                backgroundColor: 'rgba(49, 0, 60, 0.9)',
                color: '#ffffff',
                padding: '6px 10px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: '500',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
              }}
            >
              {isWaitingRoom ? 'Artist CAM' : (isFanPage ? 'Artist CAM' : 'My CAM')}
            </div>
          </div>

          {/* 두 번째 컷 - Fan CAM */}
          <div
            style={{
              flex: 1,
              backgroundColor: camOn && stream ? '#000' : '#f6f8fa',
              border: '1px solid #e1e4e8',
              borderRadius: '0 6px 6px 0',
              borderLeft: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              color: '#24292f',
              fontWeight: '500',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {(isWaitingRoom || isFanPage) && camOn && stream ? (
              // 대기실 또는 팬 페이지: 자신의 비디오를 오른쪽에 (좌우반전)
              <video
                ref={(video) => {
                  if (video && stream) {
                    fanVideoRef.current = video
                    video.srcObject = stream
                    video.play().catch((error) => {
                      console.error('PhotoModeModal: 비디오 재생 오류:', error)
                    })
                  }
                }}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)',
                }}
                autoPlay
                muted
                playsInline
              />
            ) : !isFanPage && !isWaitingRoom && otherParticipantSubscriber ? (
              // 아티스트 페이지: 팬 비디오를 오른쪽에
              <video
                ref={artistVideoRef}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)', // 팬캠 좌우반전 적용
                }}
                autoPlay
                playsInline
                muted
              />
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#656d76',
                }}
              >
                <div style={{ fontSize: '16px', marginBottom: '8px' }}>📹</div>
                <div style={{ fontSize: '12px', textAlign: 'center' }}>
                  CAM 버튼을 눌러
                  <br />
                  카메라를 켜주세요
                </div>
              </div>
            )}

            <div
              style={{
                position: 'absolute',
                bottom: '8px',
                right: '8px',
                backgroundColor: 'rgba(49, 0, 60, 0.9)',
                color: '#ffffff',
                padding: '6px 10px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: '500',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
              }}
            >
              Fan CAM
            </div>
          </div>
        </div>
        
        {/* html2canvas를 사용하므로 숨겨진 canvas는 더 이상 필요없음 */}

        {/* 하단 컨트롤 영역 */}
        <div
          style={{
            width: '600px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {/* 중앙 촬영 버튼 */}
          <button
            onClick={handleTakePhoto}
            onMouseEnter={(e) => {
              if (currentPhotoIndex <= 5) {
                e.currentTarget.style.transform = 'scale(1.02)'
                e.currentTarget.style.boxShadow = '0 8px 16px rgba(49, 0, 60, 0.2)'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)'
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)'
            }}
            style={{
              ...baseButtonStyle,
              backgroundColor: currentPhotoIndex <= 5 ? '#ffffff' : '#31003C',
              color: currentPhotoIndex <= 5 ? '#31003C' : '#ffffff',
              borderColor: '#31003C',
              borderRadius: '50px',
              padding: '12px 24px',
              minWidth: '120px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            }}
          >
            {currentPhotoIndex <= 5 ? (
              <img
                src={cameraIcon}
                alt="촬영"
                style={{
                  width: '40px',
                  height: '40px',
                  display: 'block',
                }}
              />
            ) : (
              <span
                style={{
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '500',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase',
                }}
              >
                완료
              </span>
            )}
          </button>

          {/* 우하단 장수 표시 */}
          <div
            style={{
              position: 'absolute',
              right: '0',
              bottom: '0',
              fontSize: '20px',
              fontWeight: '600',
              color: '#24292f',
              letterSpacing: '0.5px',
            }}
          >
            {currentPhotoIndex - 1} / 5
          </div>
          
          {/* 스페이스바 안내 */}
          <div
            style={{
              position: 'absolute',
              bottom: '-30px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '12px',
              color: '#656d76',
              whiteSpace: 'nowrap',
              fontWeight: '500',
            }}
          >
            💡 Tip: 스페이스바를 눌러서 촬영할 수도 있어요!
          </div>
        </div>

        {/* 업로드 상태 표시 */}
        {isUploading && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '8px',
              fontSize: '14px',
              zIndex: 10,
            }}
          >
            사진 업로드 중...
          </div>
        )}
        
        {/* 업로드 오류 표시 */}
        {uploadError && (
          <div
            style={{
              position: 'absolute',
              bottom: '80px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(255, 0, 0, 0.8)',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '4px',
              fontSize: '12px',
            }}
          >
            {uploadError}
          </div>
        )}

        {/* 개발용 임시 미리보기 (촬영된 사진이 있을 때만 표시) */}
        {capturedPhotos.length > 0 && (
          <div
            style={{
              position: 'absolute',
              bottom: '20px',
              left: '20px',
              display: 'flex',
              gap: '5px',
              padding: '5px',
              backgroundColor: 'rgba(0,0,0,0.5)',
              borderRadius: '4px',
            }}
          >
            {capturedPhotos.slice(-3).map((photo, index) => (
              <img
                key={index}
                src={photo}
                alt={`촬영 ${index + 1}`}
                style={{
                  width: '60px',
                  height: '30px',
                  objectFit: 'cover',
                  border: '1px solid white',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  // 클릭하면 새 탭에서 원본 크기로 보기
                  const newWindow = window.open()
                  if (newWindow) {
                    newWindow.document.write(`<img src="${photo}" style="max-width:100%">`)
                  }
                }}
                title="클릭하면 원본 크기로 볼 수 있습니다"
              />
            ))}
          </div>
        )}
        
        {/* 닫기 버튼 */}
        <button
          onClick={handleCloseModal}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f6f8fa'
            e.currentTarget.style.color = '#31003C'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
            e.currentTarget.style.color = '#656d76'
          }}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            fontSize: '18px',
            color: '#656d76',
            cursor: 'pointer',
            border: 'none',
            background: 'transparent',
            padding: '8px',
            borderRadius: '6px',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s ease',
          }}
        >
          ✕
        </button>
      </div>
    </div>
  )
}

export default PhotoModeModal

// import React from 'react'
// import { useWaitingRoomStore } from '../../../store/useWaitingRoomStore'
// import { useVideoRoomStore } from '../../../store/useVideoRoomStore'
// import juyeonImage from '../../../assets/juyeon.jpg'

// const PhotoModeModal: React.FC = () => {
//   const {
//     camOn,
//     stream,
//     currentPhotoIndex,
//     setCurrentPhotoIndex,
//     resetPhotoMode,
//   } = useWaitingRoomStore()

//   const handleTakePhoto = () => {
//     if (currentPhotoIndex < 5) {
//       setCurrentPhotoIndex(currentPhotoIndex + 1)
//     } else {
//       // 5번 촬영 완료 시 모달 닫기
//       resetPhotoMode()
//     }
//   }

//   const handleCloseModal = () => {
//     resetPhotoMode()
//   }

//   const handleBackdropClick = (e: React.MouseEvent) => {
//     // 바깥 영역 클릭 시 모달 닫기
//     if (e.target === e.currentTarget) {
//       handleCloseModal()
//     }
//   }

//   const handleModalClick = (e: React.MouseEvent) => {
//     // 모달 내부 클릭 시 이벤트 전파 중단
//     e.stopPropagation()
//   }

//   return (
//     <div
//       style={{
//         position: 'fixed',
//         top: 0,
//         left: 0,
//         width: '100vw',
//         height: '100vh',
//         backgroundColor: 'rgba(0, 0, 0, 0.8)',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         zIndex: 1000,
//       }}
//       onClick={handleBackdropClick}
//     >
//       <div
//         style={{
//           backgroundColor: 'white',
//           padding: '40px',
//           borderRadius: '8px',
//           boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
//           textAlign: 'center',
//           minWidth: '700px',
//           minHeight: '600px',
//           display: 'flex',
//           flexDirection: 'column',
//           alignItems: 'center',
//           justifyContent: 'center',
//           gap: '20px',
//           position: 'relative',
//         }}
//         onClick={handleModalClick}
//       >
//         {/* 2컷 사진 프레임 (5번 촬영 가능) */}
//         <div
//           style={{
//             display: 'flex',
//             gap: '4px',
//             width: '600px',
//             height: '400px',
//             border: '3px solid #333',
//             padding: '8px',
//             backgroundColor: '#f5f5f5',
//           }}
//         >
//           {/* 첫 번째 컷 - Artist CAM */}
//           <div
//             style={{
//               flex: 1,
//               backgroundColor: '#d4edda',
//               border: '1px solid #999',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               fontSize: '18px',
//               color: '#333',
//               fontWeight: 'bold',
//               position: 'relative',
//               overflow: 'hidden',
//             }}
//           >
//             {/* 기본 아티스트 이미지 */}
//             <img
//               src={juyeonImage}
//               alt="Artist Juyeon"
//               onError={(e) => {
//                 e.currentTarget.style.display = 'none'
//               }}
//               style={{
//                 width: '100%',
//                 height: '100%',
//                 objectFit: 'cover',
//                 opacity: 0.8,
//               }}
//             />
//             <div
//               style={{
//                 position: 'absolute',
//                 bottom: '8px',
//                 left: '8px',
//                 backgroundColor: 'rgba(0,0,0,0.6)',
//                 color: 'white',
//                 padding: '4px 8px',
//                 borderRadius: '4px',
//                 fontSize: '12px',
//               }}
//             >
//               Artist CAM
//             </div>
//           </div>

//           {/* 두 번째 컷 - Fan CAM */}
//           <div
//             style={{
//               flex: 1,
//               backgroundColor: camOn && stream ? '#000' : '#cce5ff',
//               border: '1px solid #999',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               fontSize: '18px',
//               color: '#333',
//               fontWeight: 'bold',
//               position: 'relative',
//               overflow: 'hidden',
//             }}
//           >
//             {camOn && stream ? (
//               <video
//                 style={{
//                   width: '100%',
//                   height: '100%',
//                   objectFit: 'cover',
//                 }}
//                 ref={(video) => {
//                   if (video && stream) {
//                     video.srcObject = stream
//                     video.play().catch(console.error)
//                   }
//                 }}
//                 autoPlay
//                 muted
//                 playsInline
//               />
//             ) : (
//               <div
//                 style={{
//                   display: 'flex',
//                   flexDirection: 'column',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   color: '#656d76',
//                 }}
//               >
//                 <div style={{ fontSize: '16px', marginBottom: '8px' }}>📹</div>
//                 <div style={{ fontSize: '12px', textAlign: 'center' }}>
//                   CAM 버튼을 눌러
//                   <br />
//                   카메라를 켜주세요
//                 </div>
//               </div>
//             )}

//             <div
//               style={{
//                 position: 'absolute',
//                 bottom: '8px',
//                 right: '8px',
//                 backgroundColor: 'rgba(0,0,0,0.6)',
//                 color: 'white',
//                 padding: '4px 8px',
//                 borderRadius: '4px',
//                 fontSize: '12px',
//               }}
//             >
//               Fan CAM {camOn && stream && '● LIVE'}
//             </div>
//           </div>
//         </div>

//         {/* 하단 컨트롤 영역 */}
//         <div
//           style={{
//             width: '600px',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             position: 'relative',
//           }}
//         >
//           {/* 중앙 촬영 버튼 */}
//           <button
//             onClick={handleTakePhoto}
//             style={{
//               backgroundColor: currentPhotoIndex <= 5 ? '#4CAF50' : '#666',
//               color: 'white',
//               border: 'none',
//               padding: '15px 30px',
//               borderRadius: '50px',
//               fontSize: '18px',
//               fontWeight: 'bold',
//               cursor: 'pointer',
//               boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
//               transition: 'all 0.2s ease',
//             }}
//             onMouseEnter={(e) => {
//               if (currentPhotoIndex <= 5) {
//                 e.currentTarget.style.transform = 'scale(1.05)'
//               }
//             }}
//             onMouseLeave={(e) => {
//               e.currentTarget.style.transform = 'scale(1)'
//             }}
//           >
//             {currentPhotoIndex <= 5 ? '촬영' : '완료'}
//           </button>

//           {/* 우하단 장수 표시 */}
//           <div
//             style={{
//               position: 'absolute',
//               right: '0',
//               bottom: '0',
//               fontSize: '24px',
//               fontWeight: 'bold',
//               color: '#333',
//             }}
//           >
//             {currentPhotoIndex} / 5
//           </div>
//         </div>

//         {/* 닫기 버튼 */}
//         <button
//           onClick={handleCloseModal}
//           style={{
//             position: 'absolute',
//             top: '15px',
//             right: '20px',
//             fontSize: '20px',
//             color: '#666',
//             cursor: 'pointer',
//             border: 'none',
//             background: 'none',
//             padding: '5px',
//             borderRadius: '50%',
//             width: '30px',
//             height: '30px',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//           }}
//           onMouseEnter={(e) => {
//             e.currentTarget.style.backgroundColor = '#f0f0f0'
//           }}
//           onMouseLeave={(e) => {
//             e.currentTarget.style.backgroundColor = 'transparent'
//           }}
//         >
//           ✕
//         </button>
//       </div>
//     </div>
//   )
// }

// // ---

// export default PhotoModeModal

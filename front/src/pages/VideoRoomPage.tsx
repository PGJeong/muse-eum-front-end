import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import Header from '../components/common/Header'
import VideoSection from '../components/video/VideoSection'
import Sidebar from '../components/sidebar/Sidebar'
import ControlBar from '../components/common/ControlBar'
import PhotoModeModal from '../components/modals/PhotoModeModal'
import ReportModal from '../components/modals/ReportModal'
// import CapturePreviewModal from '../components/modals/CapturePreviewModal'
import { useVideoRoomStore } from '../store/useVideoRoomStore'
import { useSmileDetection } from '../hooks/useSmileDetection'
import { eventAPI } from '../api/event'

const VideoRoomPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>()
  const hasConnected = useRef(false) // 🆕 연결 여부 추적
  const [smileDetectionEnabled, setSmileDetectionEnabled] = useState(false) // 웃음 감지 활성화 상태
  // const [capturedImages, setCapturedImages] = useState<string[]>([]) // 캡처된 이미지 목록
  // const [previewModalOpen, setPreviewModalOpen] = useState(false) // 미리보기 모달 상태
  const [photobookId, setPhotobookId] = useState<number | null>(null) // 포토북 ID 상태

  // 🆕 URL 파라미터에서 토큰 가져오기
  const searchParams = new URLSearchParams(window.location.search)
  const fanToken = searchParams.get('token')

  const {
    micOn,
    camOn,
    translationOn,
    sidebarOpen,
    photoModeOpen,
    reportModalOpen,
    stream,
    currentPhotoIndex,
    isConnecting,
    connectionError,
    setTranslationOn,
    setSidebarOpen,
    setPhotoModeOpen,
    setReportModalOpen,
    setCurrentPhotoIndex,
    resetPhotoMode,
    toggleCamera,
    toggleMicrophone,
    connectToVideoRoom,
    disconnectOpenViduSession,
  } = useVideoRoomStore()

  // 웃음 감지 Hook 사용
  const {
    isDetecting,
    isModelLoaded,
    captureCount,
    registerArtistVideo,
    registerFanVideo,
  } = useSmileDetection({
    enabled: smileDetectionEnabled && !!stream,
    onCaptureSuccess: async (blob) => {
      // 포토북 ID와 artistUuid 확인
      const artistUuid = sessionStorage.getItem('currentArtistUuid')

      if (photobookId && artistUuid) {
        // 서버로 웃음 탐지 사진 전송
        try {
          console.log('웃음 탐지 사진 업로드 시작:', {
            photobookId,
            artistUuid,
          })
          await eventAPI.uploadSmileCapture(photobookId, artistUuid, blob)
          console.log('웃음 탐지 사진 업로드 성공')
        } catch (error) {
          console.error('웃음 탐지 사진 업로드 실패:', error)
        }
      } else {
        console.warn('포토북 ID 또는 artistUuid가 없어 업로드를 건너뜁니다.', {
          photobookId,
          artistUuid,
        })
      }

      // 테스트용: 미리보기를 위해 blob을 base64로 변환하여 저장
      // const reader = new FileReader()
      // reader.onloadend = () => {
      //   const base64String = reader.result as string
      //   setCapturedImages(prev => [...prev, base64String])
      //   setPreviewModalOpen(true) // 자동으로 미리보기 모달 열기
      // }
      // reader.readAsDataURL(blob)
    },
    onCaptureError: (error) => {
      console.error('사진 캡처 오류:', error)
    },
  })

  // 포토북 정보 조회
  useEffect(() => {
    const fetchPhotobookInfo = async () => {
      if (!eventId) return

      try {
        const response = await eventAPI.getPhotobookByEventId(
          parseInt(eventId, 10),
        )
        if (response.isSuccess && response.result) {
          setPhotobookId(response.result)
          console.log('포토북 ID 조회 성공:', response.result)
        }
      } catch (error) {
        console.error('포토북 정보 조회 실패:', error)
      }
    }

    fetchPhotobookInfo()
  }, [eventId])

  // 🆕 연결 로직 (한 번만 실행)
  useEffect(() => {
    if (eventId && !isConnecting && !stream && !hasConnected.current) {
      console.log('팬 페이지 로드 시 영상통화 자동 연결 시작')
      hasConnected.current = true

      // 🆕 토큰이 있으면 그걸 사용, 없으면 기존 방식
      if (fanToken) {
        console.log('SSE 토큰으로 연결:', fanToken.substring(0, 20) + '...')
        connectToVideoRoom(eventId, fanToken)
      } else {
        console.log('기본 API 토큰으로 연결')
        connectToVideoRoom(eventId)
      }
    }
  }, [eventId, fanToken, isConnecting, stream, connectToVideoRoom])

  // 🆕 컴포넌트 언마운트 시 OpenVidu 세션만 정리 (SSE 연결 유지)
  useEffect(() => {
    return () => {
      console.log('🔴 VideoRoom 페이지 언마운트 - OpenVidu 세션만 정리')
      // SSE는 유지하고 OpenVidu만 정리 (페이지 전환이므로)
      disconnectOpenViduSession()
    }
  }, [disconnectOpenViduSession])

  // 마이크 토글 핸들러
  const handleMicToggle = (value: boolean) => {
    if (micOn !== value) {
      toggleMicrophone()
    }
  }

  // 신고 버튼 클릭 핸들러 (팬 전용 기능)
  const handleReport = () => {
    setReportModalOpen(true)
  }

  // 신고 모달 닫기 핸들러
  const handleReportModalClose = () => {
    setReportModalOpen(false)
  }

  // 신고 제출 핸들러
  const handleReportSubmit = async (reason: string, details: string) => {
    try {
      console.log('신고 제출:', { reason, details })
      // TODO: 실제 신고 API 호출 로직 구현
      alert('신고가 접수되었습니다.')
      setReportModalOpen(false)
    } catch (error) {
      console.error('신고 접수 오류:', error)
      alert('신고 접수 중 오류가 발생했습니다.')
    }
  }

  // eventId가 없는 경우 에러 처리
  if (!eventId) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f5f5f5',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h2>이벤트 ID를 찾을 수 없습니다</h2>
          <p>올바른 이벤트 URL로 접근해주세요.</p>
        </div>
      </div>
    )
  }

  // 연결 중 상태 표시
  if (isConnecting) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f5f5f5',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h2>영상통화에 연결 중...</h2>
          <p>잠시만 기다려주세요.</p>
          {fanToken && (
            <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
              SSE 토큰으로 연결 중...
            </p>
          )}
        </div>
      </div>
    )
  }

  // 연결 실패 상태 표시
  if (connectionError) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f5f5f5',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h2>연결 실패</h2>
          <p>{connectionError}</p>
          <button
            onClick={() => {
              hasConnected.current = false
              if (fanToken) {
                connectToVideoRoom(eventId, fanToken)
              } else {
                connectToVideoRoom(eventId)
              }
            }}
            style={{
              padding: '10px 20px',
              marginTop: '10px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            다시 시도
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#f5f5f5',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      <Header
        rightTopElement={
          <>
            {/* 팬 영상통화 상태 표시 - 주석 처리 */}
            {/* <div
              style={{
                border: '1px solid #666',
                padding: '4px 10px',
                backgroundColor: '#e9e9e9',
                marginBottom: '3px',
                fontSize: '12px',
                whiteSpace: 'nowrap',
              }}
            >
              팬 영상통화
            </div> */}
            {/* OpenVidu 연결 상태 표시 - 주석 처리 */}
            {/* <div
              style={{
                border: '1px solid #666',
                padding: '4px 10px',
                backgroundColor: connectionError ? '#ffebee' : '#e8f5e8',
                marginBottom: '3px',
                fontSize: '12px',
                whiteSpace: 'nowrap',
                color: connectionError ? '#c62828' : '#2e7d32',
              }}
            >
              {connectionError ? '연결 오류' : 'OpenVidu 연결됨'}
            </div> */}
            {/* 토큰 정보 표시 (개발 환경에서만) - 주석 처리 */}
            {/* {process.env.NODE_ENV === 'development' && fanToken && (
              <div
                style={{
                  border: '1px solid #666',
                  padding: '4px 10px',
                  backgroundColor: '#e1f5fe',
                  marginBottom: '3px',
                  fontSize: '12px',
                  whiteSpace: 'nowrap',
                  color: '#0277bd',
                }}
              >
                SSE 토큰 사용
              </div>
            )} */}
            {/* 웃음 감지 상태 표시 - ControlBar 스타일 적용 */}
            <button
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '4px',
                padding: '12px 20px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: '500',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                minWidth: '120px',
                height: '42px',
                letterSpacing: '0.3px',
                backgroundColor: smileDetectionEnabled
                  ? '#FFF3E0'
                  : 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                color: smileDetectionEnabled ? '#E65100' : '#31003C',
                borderColor: smileDetectionEnabled
                  ? '#FFB74D'
                  : 'rgba(49, 0, 60, 0.3)',
                textTransform: 'none',
              }}
              onClick={() => setSmileDetectionEnabled(!smileDetectionEnabled)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.02)'
                e.currentTarget.style.borderColor = '#31003C'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.borderColor = smileDetectionEnabled
                  ? '#FFB74D'
                  : 'rgba(49, 0, 60, 0.3)'
              }}
              title="클릭하여 웃음 감지 토글"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path
                  d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
                  style={{ display: smileDetectionEnabled ? 'block' : 'none' }}
                />
                <path
                  d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM8.5 8c.83 0 1.5.67 1.5 1.5S9.33 11 8.5 11 7 10.33 7 9.5 7.67 8 8.5 8zm7 0c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zm.5 9.5c-1.33-1.33-3.08-2-5-2s-3.67.67-5 2V16c1.33-1.33 3.08-2 5-2s3.67.67 5 2v1.5z"
                  style={{ display: !smileDetectionEnabled ? 'block' : 'none' }}
                />
              </svg>
              <span style={{ fontSize: '11px' }}>
                {smileDetectionEnabled && isDetecting
                  ? `웃음 감지 중 (${captureCount})`
                  : smileDetectionEnabled && !isModelLoaded
                    ? '모델 로딩 중...'
                    : smileDetectionEnabled
                      ? '웃음 감지 준비'
                      : '웃음 감지 OFF'}
              </span>
            </button>
            {/* 미리보기 버튼 (캡처된 이미지가 있을 때만) */}
            {/* {capturedImages.length > 0 && (
              <div
                style={{
                  border: '1px solid #666',
                  padding: '4px 10px',
                  backgroundColor: '#e3f2fd',
                  marginBottom: '3px',
                  fontSize: '12px',
                  whiteSpace: 'nowrap',
                  color: '#1565c0',
                  cursor: 'pointer',
                }}
                onClick={() => setPreviewModalOpen(true)}
                title="클릭하여 캡처된 사진 보기"
              >
                📷 캡처된 사진 ({capturedImages.length})
              </div>
            )} */}
          </>
        }
      />

      {/* 메인 컨텐츠 영역 - 수평 배치 */}
      <div
        style={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
          gap: '10px',
          padding: '10px',
        }}
      >
        <VideoSection
          camOn={camOn}
          stream={stream}
          translationOn={translationOn}
          onArtistVideoRef={registerArtistVideo}
          onFanVideoRef={registerFanVideo}
        />
        {sidebarOpen && <Sidebar />}
      </div>

      <ControlBar
        micOn={micOn}
        camOn={camOn}
        translationOn={translationOn}
        sidebarOpen={sidebarOpen}
        setMicOn={handleMicToggle}
        setTranslationOn={setTranslationOn}
        setSidebarOpen={setSidebarOpen}
        setPhotoModeOpen={setPhotoModeOpen}
        toggleCamera={toggleCamera}
        onReport={handleReport} // 🆕 팬 전용 신고 기능
      />

      {/* PhotoModeModal */}
      {photoModeOpen && (
        <PhotoModeModal
          camOn={camOn}
          stream={stream}
          currentPhotoIndex={currentPhotoIndex}
          setCurrentPhotoIndex={setCurrentPhotoIndex}
          resetPhotoMode={resetPhotoMode}
        />
      )}

      {/* 신고 모달 (팬 전용) */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={handleReportModalClose}
        onSubmit={handleReportSubmit}
      />

      {/* 캡처 미리보기 모달 (테스트용) */}
      {/* <CapturePreviewModal
        isOpen={previewModalOpen}
        images={capturedImages}
        onClose={() => setPreviewModalOpen(false)}
        onClear={() => setCapturedImages([])}
      /> */}
    </div>
  )
}

export default VideoRoomPage

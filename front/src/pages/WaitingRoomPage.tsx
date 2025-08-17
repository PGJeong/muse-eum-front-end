import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Header from '../components/common/Header'
import VideoSection from '../components/video/VideoSection'
import Sidebar from '../components/sidebar/Sidebar'
import ControlBar from '../components/common/ControlBar'
import PhotoModeModal from '../components/modals/PhotoModeModal'
import { SettingsModal } from '../components/modals/settings'
import TutorialModal from '../components/modals/tutorial/TutorialModal'
import { useWaitingRoomStore } from '../store/useWaitingRoomStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { useAuthStore } from '../store/useAuthStore'
import useSSEStore from '../store/useSSEStore'
import type { TutorialStep } from '../types/tutorial.types'

const WaitingRoomPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>()
  const { isAuthenticated, user } = useAuthStore()
  const navigate = useNavigate()
  
  // SSE 상태 관리
  const { initialize, connect: connectSSE } = useSSEStore()

  const {
    // 기본 상태
    micOn,
    camOn,
    translationOn,
    sidebarOpen,
    photoModeOpen,
    stream,
    currentPhotoIndex,
    isConnecting,
    connectionError,

    // SSE 상태 추가
    sseConnectionStatus,
    nextToken,
    queuePosition,
    isMyTurn,
    roomStatus,
    fanList,

    // 액션들
    setTranslationOn,
    setSidebarOpen,
    setPhotoModeOpen,
    setCurrentPhotoIndex,
    resetPhotoMode,
    toggleCamera,
    toggleMicrophone,
    connectToWaitingRoom,
    disconnectFromWaitingRoom,
  } = useWaitingRoomStore()

  const { isOpen: isSettingsModalOpen } = useSettingsStore()

  // 튜토리얼 상태
  const [isTutorialOpen, setIsTutorialOpen] = useState(false)
  const [tutorialStep, setTutorialStep] = useState<TutorialStep>(1)

  const tutorialContents = [
    {
      title: '실시간 번역 차단 on/off',
      content:
        '화면 하단의 차단 버튼을 눌러 실시간 번역 차단을 켜거나 끌 수 있습니다. 차단이 켜져 있으면 영상의 음성이 실시간으로 번역되어 화면에 표시됩니다.',
    },
    {
      title: '실시간 기념사진 촬영',
      content:
        '실시간 인생네컷 촬영 모드 버튼을 클릭하면 특별한 순간을 기념사진으로 남길 수 있습니다. 다양한 프레임과 효과를 선택해서 나만의 추억을 만들어보세요.',
    },
    {
      title: '대본',
      content:
        '대본 탭에서 전체 영상의 스크립트를 확인할 수 있습니다. 특정 부분으로 바로 이동하거나 내용을 검색할 수 있습니다.',
    },
    {
      title: '채팅',
      content:
        '우측 패널의 채팅 기능을 통해 다른 시청자들과 실시간으로 소통할 수 있습니다. 질문이나 의견을 자유롭게 나누어 보세요.',
    },
    {
      title: '시간 확인',
      content:
        '화면 상단 중앙의 타이머를 통해 현재 시간을 확인할 수 있습니다. 이벤트 진행 시간과 남은 시간을 파악하여 더 나은 시청 경험을 즐기세요.',
    },
  ]

  // SSE 초기화 (App 레벨에서 한 번만)
  useEffect(() => {
    initialize()
  }, [])
  
  useEffect(() => {
    if (
      eventId &&
      isAuthenticated &&
      !isConnecting &&
      !stream &&
      sseConnectionStatus !== 'connected'
    ) {
      console.log('[WaitingRoomPage] 페이지 로드 시 대기실 연결 시작')
      connectToWaitingRoom(eventId)
      
      // SSE 연결도 시작 (useSSEStore 사용)
      connectSSE(parseInt(eventId))
    }

    return () => {
      // 언마운트 시 OpenVidu 연결만 해제 (SSE 연결 유지)
      if (!eventId || !isAuthenticated) {
        console.log('[WaitingRoomPage] 페이지 언마운트 시 OpenVidu 연결 해제')
        // disconnectFromWaitingRoom()에서 SSE 해제 부분이 제거되었으므로 
        // OpenVidu만 해제됨
        disconnectFromWaitingRoom()
      }
    }
  }, [eventId, isAuthenticated, connectSSE])

  // 🆕 nextToken 감지해서 페이지 이동 (역할별 라우팅)
  useEffect(() => {
    if (nextToken && eventId) {
      console.log('토큰 받음, 영상통화로 이동:', nextToken)

      // 🆕 사용자 역할에 따른 페이지 라우팅
      if (user?.role === 'FAN') {
        console.log('팬 계정 - VideoRoomPage로 이동')
        navigate(
          `/video-room/${eventId}?token=${encodeURIComponent(nextToken)}`,
        )
      } else if (user?.role === 'ARTIST') {
        console.log('아티스트 계정 - ArtistVideoRoomPage로 이동')
        navigate(
          `/artist-video-room/${eventId}?token=${encodeURIComponent(nextToken)}`,
        )
      } else {
        console.log('역할 불명 - 기본 ArtistVideoRoomPage로 이동')
        navigate(
          `/artist-video-room/${eventId}?token=${encodeURIComponent(nextToken)}`,
        )
      }
    }
  }, [nextToken, eventId, navigate, user?.role]) // 🆕 user.role 의존성 추가

  // 설정 모달 완료 시 튜토리얼 시작
  const handleSettingsComplete = () => {
    setIsTutorialOpen(true)
    setTutorialStep(1)
  }

  const handleTutorialPrevious = () => {
    if (tutorialStep > 1) {
      setTutorialStep((tutorialStep - 1) as TutorialStep)
    }
  }

  const handleTutorialNext = () => {
    if (tutorialStep < 5) {
      setTutorialStep((tutorialStep + 1) as TutorialStep)
    } else {
      setIsTutorialOpen(false)
    }
  }

  const handleTutorialClose = () => {
    setIsTutorialOpen(false)
    setTutorialStep(1)
  }

  // 마이크 토글 핸들러 (OpenVidu 기반)
  const handleMicToggle = (value: boolean) => {
    if (micOn !== value) {
      toggleMicrophone()
    }
  }

  // 모달이 열려있을 때 배경 흐림 처리 (단, 튜토리얼은 제외)
  const shouldBlurBackground = isSettingsModalOpen

  // 인증되지 않은 경우
  if (!isAuthenticated) {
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
          <h2>로그인이 필요합니다</h2>
          <p>서비스를 이용하시려면 먼저 로그인해주세요.</p>
        </div>
      </div>
    )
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

  // 연결 중 또는 에러 상태 표시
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
          <h2>대기실에 연결 중...</h2>
          <p>잠시만 기다려주세요.</p>
        </div>
      </div>
    )
  }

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
            onClick={() => connectToWaitingRoom(eventId)}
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
            {/* 대기실 연결 상태 표시 - 주석 처리 */}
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
              대기실 연결됨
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
            {/* SSE 상태 표시 추가 - 주석 처리 */}
            {/* <div
              style={{
                border: '1px solid #666',
                padding: '4px 10px',
                backgroundColor:
                  sseConnectionStatus === 'connected'
                    ? '#e8f5e8'
                    : sseConnectionStatus === 'connecting'
                      ? '#fff3cd'
                      : sseConnectionStatus === 'error'
                        ? '#ffebee'
                        : '#f5f5f5',
                marginBottom: '3px',
                fontSize: '12px',
                whiteSpace: 'nowrap',
                color:
                  sseConnectionStatus === 'connected'
                    ? '#2e7d32'
                    : sseConnectionStatus === 'connecting'
                      ? '#856404'
                      : sseConnectionStatus === 'error'
                        ? '#c62828'
                        : '#666',
              }}
            >
              SSE {sseConnectionStatus}
            </div> */}
          </>
        }
      />

      {/* PhotoModeModal - Header 다음에 렌더링하여 DOM 순서 우선순위 확보 */}
      {photoModeOpen && (
        <PhotoModeModal
          camOn={camOn}
          stream={stream}
          currentPhotoIndex={currentPhotoIndex}
          setCurrentPhotoIndex={setCurrentPhotoIndex}
          resetPhotoMode={resetPhotoMode}
        />
      )}

      {/* 팬용 SSE 정보 표시 */}
      {user?.role === 'FAN' && (
        <>
          {queuePosition && (
            <div
              style={{
                position: 'absolute',
                top: '80px',
                left: '20px',
                background: 'rgba(255, 255, 255, 0.95)',
                padding: '12px 16px',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                border: '1px solid #ddd',
                zIndex: 1000,
              }}
            >
              🕐 대기 순서: <strong>{queuePosition}번째</strong>
            </div>
          )}

          {isMyTurn && (
            <div
              style={{
                position: 'absolute',
                top: '120px',
                left: '20px',
                background: 'linear-gradient(135deg, #ffd700, #ffed4a)',
                padding: '16px 20px',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(255,215,0,0.3)',
                border: '2px solid #ffd700',
                fontWeight: 'bold',
                fontSize: '16px',
                zIndex: 1001,
                animation: 'pulse 2s infinite',
              }}
            >
              🎉 당신의 차례입니다!
            </div>
          )}

          {nextToken && (
            <div
              style={{
                position: 'absolute',
                top: '170px',
                left: '20px',
                background: 'rgba(173, 216, 230, 0.95)',
                padding: '10px 14px',
                borderRadius: '8px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                border: '1px solid #87ceeb',
                fontSize: '12px',
                maxWidth: '300px',
                wordBreak: 'break-all',
                zIndex: 1000,
              }}
            >
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                다음 세션 토큰:
              </div>
              <div style={{ fontFamily: 'monospace' }}>
                {nextToken.length > 40
                  ? `${nextToken.substring(0, 40)}...`
                  : nextToken}
              </div>
            </div>
          )}
        </>
      )}

      {/* 매니저용 SSE 정보 표시 */}
      {user?.role === 'MANAGER' && roomStatus && (
        <div
          style={{
            position: 'absolute',
            top: '80px',
            right: '20px',
            background: 'rgba(255, 255, 255, 0.95)',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            border: '1px solid #ddd',
            minWidth: '200px',
            zIndex: 1000,
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
            📊 대기실 현황
          </div>
          <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
            <div>
              총 대기 인원: <strong>{fanList.length}명</strong>
            </div>
            {roomStatus.currentSession && (
              <div style={{ marginTop: '4px' }}>
                현재 세션: {roomStatus.currentSession}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 메인 컨텐츠 영역 - 수평 배치 */}
      <div
        style={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
          gap: '10px',
          padding: '10px',
          opacity: shouldBlurBackground ? 0.3 : 1,
          pointerEvents: shouldBlurBackground ? 'none' : 'auto',
          transition: 'opacity 0.3s ease',
        }}
      >
        <VideoSection
          camOn={camOn}
          stream={stream}
          translationOn={translationOn}
        />
        {sidebarOpen && <Sidebar />}
      </div>

      <div
        style={{
          opacity: shouldBlurBackground ? 0.3 : 1,
          pointerEvents: shouldBlurBackground ? 'none' : 'auto',
          transition: 'opacity 0.3s ease',
        }}
      >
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
        />
      </div>


      {/* 설정 모달에 eventId 전달 */}
      <SettingsModal eventId={eventId} onComplete={handleSettingsComplete} />

      {/* 튜토리얼 모달 */}
      {isTutorialOpen && (
        <TutorialModal
          isOpen={isTutorialOpen}
          currentStep={tutorialStep}
          contents={tutorialContents}
          onPrevious={handleTutorialPrevious}
          onNext={handleTutorialNext}
          onClose={handleTutorialClose}
        />
      )}

      {/* CSS 애니메이션 추가 */}
      <style>{`
      @keyframes pulse {
        0% {
          transform: scale(1);
          box-shadow: 0 4px 12px rgba(255,215,0,0.3);
        }
        50% {
          transform: scale(1.05);
          box-shadow: 0 6px 16px rgba(255,215,0,0.5);
        }
        100% {
          transform: scale(1);
          box-shadow: 0 4px 12px rgba(255,215,0,0.3);
        }
      }
    `}</style>
    </div>
  )
}

export default WaitingRoomPage

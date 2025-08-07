import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import Header from '../components/common/Header'
import VideoSection from '../components/video/VideoSection'
import Sidebar from '../components/sidebar/Sidebar'
import ControlBar from '../components/common/ControlBar'
import PhotoModeModal from '../components/modals/PhotoModeModal'
import { SettingsModal } from '../components/modals/settings'
import TutorialModal from '../components/modals/tutorial/TutorialModal'
import { useWaitingRoomStore } from '../store/useWaitingRoomStore'
import { useSettingsStore } from '../store/useSettingsStore'
import type { TutorialStep } from '../types/tutorial.types'

const WaitingRoomPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>()

  const {
    micOn,
    camOn,
    translationOn,
    sidebarOpen,
    photoModeOpen,
    stream,
    currentPhotoIndex,
    isConnecting,
    connectionError,
    // setMicOn,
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

  // OpenVidu 연결 (페이지 로드 시 자동 실행)
  useEffect(() => {
    if (eventId && !isConnecting && !stream) {
      console.log('페이지 로드 시 대기실 자동 연결 시작')
      connectToWaitingRoom(eventId)
    }

    // 컴포넌트 언마운트 시 연결 해제
    return () => {
      console.log('페이지 언마운트 시 대기실 연결 해제')
      disconnectFromWaitingRoom()
    }
  }, [eventId])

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
            <div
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
            </div>
            <div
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
            </div>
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
    </div>
  )
}

export default WaitingRoomPage

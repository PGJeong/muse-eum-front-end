import React, { useState } from 'react'
import { useParams } from 'react-router-dom' // 🆕 useParams import 추가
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
  // 🆕 URL에서 eventId 가져오기
  const { eventId } = useParams<{ eventId: string }>()

  const {
    micOn,
    camOn,
    translationOn,
    sidebarOpen,
    photoModeOpen,
    stream,
    currentPhotoIndex,
    setMicOn,
    setTranslationOn,
    setSidebarOpen,
    setPhotoModeOpen,
    setCurrentPhotoIndex,
    resetPhotoMode,
    toggleCamera,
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
      title: '모드 전환',
      content:
        '화면 상단에서 두 가지 모드로 전환할 수 있습니다. "실시간 인식내용 활영 모드"와 "영통끝낸 모드" 중에서 원하는 모드를 선택하여 다양한 방식으로 콘텐츠를 즐겨보세요.',
    },
    {
      title: '채팅',
      content:
        '우측 패널의 채팅 기능을 통해 다른 시청자들과 실시간으로 소통할 수 있습니다. 질문이나 의견을 자유롭게 나누어 보세요.',
    },
    {
      title: '대본',
      content:
        '대본 탭에서 전체 영상의 스크립트를 확인할 수 있습니다. 특정 부분으로 바로 이동하거나 내용을 검색할 수 있습니다.',
    },
    {
      title: '남은 시간 안내',
      content:
        '하단 프로그레스 바에서 현재 재생 위치와 남은 시간을 확인할 수 있습니다. 마우스를 올려놓으면 더 자세한 정보를 볼 수 있습니다.',
    },
  ]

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

  // 모달이 열려있을 때 배경 흐림 처리
  const shouldBlurBackground = isSettingsModalOpen || isTutorialOpen

  // 🆕 eventId가 없는 경우 에러 처리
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
              입장번호 / 전체인원
            </div>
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
              남은 대기인원 &nbsp;&nbsp; N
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
          setMicOn={setMicOn}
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

      {/* 🆕 설정 모달에 eventId 전달 */}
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

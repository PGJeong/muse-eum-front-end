import React from 'react'
import Header from '../components/common/Header'
import VideoSection from '../components/video/VideoSection'
import Sidebar from '../components/sidebar/Sidebar'
import ControlBar from '../components/common/ControlBar'
import PhotoModeModal from '../components/modals/PhotoModeModal'
import { useVideoRoomStore } from '../store/useVideoRoomStore'

const VideoRoomPage: React.FC = () => {
  const {
    micOn,
    camOn,
    translationOn,
    sidebarOpen,
    photoModeOpen,
    stream,
    currentPhotoIndex,
    setMicOn,
    // setCamOn,
    setTranslationOn,
    setSidebarOpen,
    setPhotoModeOpen,
    setCurrentPhotoIndex,
    resetPhotoMode,
    toggleCamera,
  } = useVideoRoomStore()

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
          <div
            style={{
              border: '1px solid #666',
              padding: '4px 10px',
              backgroundColor: '#e9e9e9',
              fontSize: '12px',
              whiteSpace: 'nowrap',
            }}
          >
            Next 선우
          </div>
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
        {/* VideoSection에 Props 전달 */}
        <VideoSection
          camOn={camOn}
          stream={stream}
          translationOn={translationOn}
        />
        {sidebarOpen && <Sidebar />}
      </div>
      <ControlBar
        micOn={micOn}
        camOn={camOn}
        translationOn={translationOn}
        sidebarOpen={sidebarOpen}
        setMicOn={setMicOn}
        // setCamOn={setCamOn}
        setTranslationOn={setTranslationOn}
        setSidebarOpen={setSidebarOpen}
        setPhotoModeOpen={setPhotoModeOpen}
        toggleCamera={toggleCamera}
      />

      {/* VideoRoomPage에서 PhotoModeModal 렌더링 부분에 로그 추가 */}
      {photoModeOpen && (
        <>
          {console.log('PhotoModeModal Props:', {
            camOn,
            stream: !!stream,
            currentPhotoIndex,
          })}
          <PhotoModeModal
            camOn={camOn}
            stream={stream}
            currentPhotoIndex={currentPhotoIndex}
            setCurrentPhotoIndex={setCurrentPhotoIndex}
            resetPhotoMode={resetPhotoMode}
          />
        </>
      )}
    </div>
  )
}

export default VideoRoomPage

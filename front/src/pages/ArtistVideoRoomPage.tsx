import React from 'react'
import Header from '../components/common/Header'
import VideoSection from '../components/video/VideoSection'
import Sidebar from '../components/sidebar/Sidebar'
import ControlBar from '../components/common/ControlBar'
import PhotoModeModal from '../components/modals/PhotoModeModal'
import ReportModal from '../components/modals/ReportModal' // 추가: 신고 모달 import
import { useArtistVideoRoomStore } from '../store/useArtistVideoRoomStore'

const ArtistVideoRoomPage: React.FC = () => {
  const {
    micOn,
    camOn,
    translationOn,
    sidebarOpen,
    photoModeOpen,
    reportModalOpen, // 추가: 신고 모달 상태
    stream,
    currentPhotoIndex,
    setMicOn,
    // setCamOn,
    setTranslationOn,
    setSidebarOpen,
    setPhotoModeOpen,
    setReportModalOpen, // 추가: 신고 모달 상태 setter
    setCurrentPhotoIndex,
    resetPhotoMode,
    toggleCamera,
  } = useArtistVideoRoomStore()

  // 추가: 신고 버튼 클릭 핸들러
  const handleReport = () => {
    setReportModalOpen(true)
  }

  // 추가: 신고 모달 닫기 핸들러
  const handleReportModalClose = () => {
    setReportModalOpen(false)
  }

  // 추가: 신고 제출 핸들러
  const handleReportSubmit = async (reason: string, details: string) => {
    try {
      // TODO: 실제 신고 API 호출 로직 구현
      console.log('신고 제출:', { reason, details })

      // 예시 API 호출
      // await submitReport({
      //   reason,
      //   details,
      //   targetUserId: 'artist_id',
      //   roomId: 'current_room_id',
      //   timestamp: new Date()
      // })

      alert('신고가 접수되었습니다.')
      setReportModalOpen(false)
    } catch (error) {
      console.error('신고 접수 오류:', error)
      alert('신고 접수 중 오류가 발생했습니다.')
    }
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
        onReport={handleReport} // 추가: 신고 핸들러 전달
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

      {/* 추가: 신고 모달 */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={handleReportModalClose}
        onSubmit={handleReportSubmit}
      />
    </div>
  )
}

export default ArtistVideoRoomPage

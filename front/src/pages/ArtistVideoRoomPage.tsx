import React, { useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import Header from '../components/common/Header'
import VideoSection from '../components/video/VideoSection'
import Sidebar from '../components/sidebar/Sidebar'
import ControlBar from '../components/common/ControlBar'
import PhotoModeModal from '../components/modals/PhotoModeModal'
import ReportModal from '../components/modals/ReportModal'
import { useArtistVideoRoomStore } from '../store/useArtistVideoRoomStore'

const ArtistVideoRoomPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>()
  const hasConnected = useRef(false) // 🆕 연결 여부 추적

  // 🆕 URL 파라미터에서 토큰 가져오기 (4단계)
  const searchParams = new URLSearchParams(window.location.search)
  const artistToken = searchParams.get('token')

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
    // sseConnectionStatus,
    // nextToken,
    // setMicOn,
    setTranslationOn,
    setSidebarOpen,
    setPhotoModeOpen,
    setReportModalOpen,
    setCurrentPhotoIndex,
    resetPhotoMode,
    toggleCamera,
    toggleMicrophone,
    connectToVideoRoom,
    // disconnectFromVideoRoom,
  } = useArtistVideoRoomStore()

  // 🆕 연결 로직 (한 번만 실행)
  useEffect(() => {
    if (eventId && !isConnecting && !stream && !hasConnected.current) {
      console.log('아티스트 페이지 로드 시 영상통화 자동 연결 시작')
      hasConnected.current = true

      // 🆕 토큰이 있으면 그걸 사용, 없으면 기존 방식
      if (artistToken) {
        console.log('SSE 토큰으로 연결:', artistToken.substring(0, 20) + '...')
        connectToVideoRoom(eventId, artistToken)
      } else {
        console.log('기본 API 토큰으로 연결')
        connectToVideoRoom(eventId)
      }
    }
  }, [eventId, artistToken, isConnecting, stream, connectToVideoRoom])

  // 🆕 컴포넌트 언마운트 시에만 연결 해제
  useEffect(() => {
    // return () => {
    //   console.log('🔴 컴포넌트 실제 언마운트 - 연결 해제 실행')
    //   disconnectFromVideoRoom()
    // }
  }, []) // 🆕 빈 의존성 배열 - 컴포넌트 언마운트 시에만 실행

  // 마이크 토글 핸들러 (OpenVidu 기반)
  const handleMicToggle = (value: boolean) => {
    if (micOn !== value) {
      toggleMicrophone()
    }
  }

  // 신고 버튼 클릭 핸들러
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
      // TODO: 실제 신고 API 호출 로직 구현
      console.log('신고 제출:', { reason, details })

      // 예시 API 호출
      // await submitReport({
      //   reason,
      //   details,
      //   targetUserId: 'fan_id',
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
          <h2>영상통화에 연결 중...</h2>
          <p>잠시만 기다려주세요.</p>
          {/* 🆕 디버깅용 토큰 정보 표시 */}
          {artistToken && (
            <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
              SSE 토큰으로 연결 중...
            </p>
          )}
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
            onClick={() => {
              // 🆕 재시도 시 hasConnected 리셋
              hasConnected.current = false
              // 🆕 재시도 시에도 토큰 파라미터 고려
              if (artistToken) {
                connectToVideoRoom(eventId, artistToken)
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
            {/* 아티스트 영상통화 상태 표시 - 주석 처리 */}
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
              아티스트 영상통화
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
            {/* SSE 상태 표시 - 주석 처리 */}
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
            {/* 토큰 정보 표시 (개발 환경에서만) - 주석 처리 */}
            {/* {process.env.NODE_ENV === 'development' && artistToken && (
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
            {/* NEXT_ARTIST_TOKEN 수신 표시 (아티스트용) - 주석 처리 */}
            {/* {nextToken && (
              <div
                style={{
                  border: '1px solid #666',
                  padding: '4px 10px',
                  backgroundColor: '#fff3e0',
                  marginBottom: '3px',
                  fontSize: '12px',
                  whiteSpace: 'nowrap',
                  color: '#e65100',
                }}
              >
                🔄 팬 전환 신호 수신 (세션 유지)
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
        onReport={handleReport}
      />

      {/* PhotoModeModal */}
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

      {/* 신고 모달 */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={handleReportModalClose}
        onSubmit={handleReportSubmit}
      />
    </div>
  )
}

export default ArtistVideoRoomPage

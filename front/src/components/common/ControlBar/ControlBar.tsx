import React from 'react'
import { useLocation } from 'react-router-dom' // 추가: 현재 경로 확인을 위한 hook

interface ControlBarProps {
  micOn: boolean
  camOn: boolean
  translationOn: boolean
  sidebarOpen: boolean
  setMicOn: (value: boolean) => void
  // setCamOn: (value: boolean) => void
  setTranslationOn: (value: boolean) => void
  setSidebarOpen: (value: boolean) => void
  setPhotoModeOpen: (value: boolean) => void
  toggleCamera: () => Promise<void>
  onReport?: () => void // 추가: 신고 버튼 클릭 핸들러 (선택적)
}

const ControlBar: React.FC<ControlBarProps> = ({
  micOn,
  camOn,
  translationOn,
  sidebarOpen,
  setMicOn,
  // setCamOn,
  setTranslationOn,
  setSidebarOpen,
  setPhotoModeOpen,
  toggleCamera,
  onReport,
}) => {
  const location = useLocation()
  const isArtistVideoRoom = location.pathname.startsWith('/artist-video-room')

  const handleReport = () => {
    if (onReport) {
      onReport()
    } else {
      // 기본 신고 처리 로직
      alert('신고 기능이 실행됩니다.')
    }
  }

  // 공통 버튼 스타일
  const baseButtonStyle: React.CSSProperties = {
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
    minWidth: '72px',
    height: '42px',
    letterSpacing: '0.3px',
    textTransform: 'uppercase',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
  }

  // 활성화된 버튼 스타일
  const activeStyle: React.CSSProperties = {
    transform: 'scale(1)',
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 24px',
        backgroundColor: '#fafbfc',
        borderTop: '1px solid #e1e4e8',
        height: '75px',
        flexShrink: 0,
        position: 'relative',
      }}
    >
      {/* 좌측 컨트롤 */}
      <div style={{ display: 'flex', gap: '12px', flex: '1 1 0' }}>
        <button
          onClick={() => setMicOn(!micOn)}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.02)'
            e.currentTarget.style.borderColor = micOn ? '#31003C' : '#9ca3af'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
            e.currentTarget.style.borderColor = micOn ? '#31003C' : '#e5e7eb'
          }}
          style={{
            ...baseButtonStyle,
            backgroundColor: micOn ? '#31003C' : 'rgba(255, 255, 255, 0.9)',
            color: micOn ? '#ffffff' : '#6b7280',
            borderColor: micOn ? '#31003C' : '#e5e7eb',
            ...(micOn ? activeStyle : {}),
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
          </svg>
          <span style={{ fontSize: '11px' }}>
            MIC
          </span>
        </button>

        <button
          onClick={toggleCamera}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.02)'
            e.currentTarget.style.borderColor = camOn ? '#31003C' : '#9ca3af'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
            e.currentTarget.style.borderColor = camOn ? '#31003C' : '#e5e7eb'
          }}
          style={{
            ...baseButtonStyle,
            backgroundColor: camOn ? '#31003C' : 'rgba(255, 255, 255, 0.9)',
            color: camOn ? '#ffffff' : '#6b7280',
            borderColor: camOn ? '#31003C' : '#e5e7eb',
            ...(camOn ? activeStyle : {}),
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
          </svg>
          <span style={{ fontSize: '11px' }}>
            CAM
          </span>
        </button>
      </div>

      {/* 중앙 번역 컨트롤 - 절대 위치로 뷰포트 가운데 배치 */}
      <div style={{ 
        display: 'flex', 
        gap: '12px',
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
      }}>
        <button
          data-tutorial="translation-toggle"
          onClick={() => setTranslationOn(!translationOn)}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.02)'
            e.currentTarget.style.borderColor = translationOn ? '#6366f1' : '#9ca3af'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
            e.currentTarget.style.borderColor = translationOn ? '#6366f1' : '#e5e7eb'
          }}
          style={{
            ...baseButtonStyle,
            backgroundColor: translationOn ? '#6366f1' : 'rgba(255, 255, 255, 0.9)',
            color: translationOn ? '#ffffff' : '#6b7280',
            borderColor: translationOn ? '#6366f1' : '#e5e7eb',
            minWidth: '110px',
            ...(translationOn ? activeStyle : {}),
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
          </svg>
          <span style={{ fontSize: '11px', textTransform: 'none' }}>
            실시간 번역 자막
          </span>
        </button>

        <button
          data-tutorial="photo-mode"
          onClick={() => setPhotoModeOpen(true)}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.02)'
            e.currentTarget.style.borderColor = '#9ca3af'
            e.currentTarget.style.backgroundColor = 'rgba(249, 250, 251, 1)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
            e.currentTarget.style.borderColor = '#e5e7eb'
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)'
          }}
          style={{
            ...baseButtonStyle,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            color: '#6b7280',
            borderColor: '#e5e7eb',
            minWidth: '110px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8.5 13.5L11 16.5L14.5 12L19 18H5M21 19V5C21 3.89 20.1 3 19 3H5A2 2 0 0 0 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19Z"/>
          </svg>
          <span style={{ fontSize: '11px', textTransform: 'none' }}>
            실시간 사진 촬영
          </span>
        </button>
      </div>

      {/* 우측 서비스 */}
      <div style={{ display: 'flex', gap: '12px', flex: '1 1 0', justifyContent: 'flex-end' }}>
        {isArtistVideoRoom && (
          <button
            onClick={handleReport}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.02)'
              e.currentTarget.style.borderColor = '#ef4444'
              e.currentTarget.style.backgroundColor = '#ef4444'
              e.currentTarget.style.color = '#ffffff'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)'
              e.currentTarget.style.borderColor = '#ef4444'
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)'
              e.currentTarget.style.color = '#ef4444'
            }}
            style={{
              ...baseButtonStyle,
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              color: '#ef4444',
              borderColor: '#ef4444',
              borderWidth: '1px',
              borderStyle: 'solid',
              minWidth: '80px',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 10h8c-.55 3.96-3.11 7.53-8 8.88V12z"/>
            </svg>
            <span style={{ fontSize: '11px' }}>
              신고
            </span>
          </button>
        )}

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.02)'
            e.currentTarget.style.borderColor = sidebarOpen ? '#d97706' : '#1f002a'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
            e.currentTarget.style.borderColor = sidebarOpen ? '#f59e0b' : '#31003C'
          }}
          style={{
            ...baseButtonStyle,
            backgroundColor: sidebarOpen ? '#f59e0b' : '#31003C',
            color: '#ffffff',
            borderColor: sidebarOpen ? '#f59e0b' : '#31003C',
            minWidth: '80px',
            ...(sidebarOpen ? activeStyle : {}),
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            {sidebarOpen ? (
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            ) : (
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            )}
          </svg>
          <span style={{ fontSize: '11px' }}>
            {sidebarOpen ? '닫기' : '대본 / 채팅'}
          </span>
        </button>
      </div>
    </div>
  )
}

export default ControlBar

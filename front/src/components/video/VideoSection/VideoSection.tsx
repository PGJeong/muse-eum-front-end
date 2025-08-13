// src/components/video/VideoSection/VideoSection.tsx
import React from 'react'
import { useLocation } from 'react-router-dom'
import ArtistCam from '../ArtistCam'
import FanCam from '../FanCam'
import SubtitleBar from '../SubtitleBar'

interface VideoSectionProps {
  camOn: boolean
  stream: MediaStream | null
  translationOn: boolean
  onArtistVideoRef?: (ref: HTMLVideoElement | null) => void
  onFanVideoRef?: (ref: HTMLVideoElement | null) => void
}

const VideoSection: React.FC<VideoSectionProps> = ({
  camOn,
  stream,
  translationOn,
  onArtistVideoRef,
  onFanVideoRef,
}) => {
  const location = useLocation()

  // 🆕 페이지 타입 정확히 구분
  const isArtistVideoRoom = location.pathname.startsWith('/artist-video-room')
  const isFanVideoRoom = location.pathname.startsWith('/video-room')
  const isWaitingRoom = location.pathname.startsWith('/waiting-room')

  console.log('VideoSection - 현재 경로:', location.pathname)
  console.log('VideoSection - 아티스트 영상통화방 여부:', isArtistVideoRoom)
  console.log('VideoSection - 팬 영상통화방 여부:', isFanVideoRoom)
  console.log('VideoSection - 대기실 여부:', isWaitingRoom)

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        minWidth: 0,
      }}
    >
      {/* CAM 영역 (전체 확장) */}
      <div
        style={{
          display: 'flex',
          gap: '2px',
          flex: 1,
          minHeight: '300px',
        }}
      >
        {isArtistVideoRoom ? (
          // 아티스트 영상통화방: 아티스트가 제어권을 가짐
          <>
            <ArtistCam camOn={camOn} stream={stream} pageType="artist-video-room" onVideoRef={onArtistVideoRef} />
            <FanCam pageType="artist-video-room" onVideoRef={onFanVideoRef} />
          </>
        ) : isFanVideoRoom ? (
          // 🆕 팬 영상통화방: 팬이 제어권을 가짐, 아티스트는 원격 스트림
          <>
            <ArtistCam pageType="fan-video-room" onVideoRef={onArtistVideoRef} />
            <FanCam camOn={camOn} stream={stream} pageType="fan-video-room" onVideoRef={onFanVideoRef} />
          </>
        ) : (
          // 대기실: 팬이 제어권을 가짐, 아티스트는 미리보기 이미지
          <>
            <ArtistCam pageType="waiting-room" onVideoRef={onArtistVideoRef} />
            <FanCam camOn={camOn} stream={stream} pageType="waiting-room" onVideoRef={onFanVideoRef} />
          </>
        )}
      </div>

      <SubtitleBar translationOn={translationOn} />
    </div>
  )
}

export default VideoSection

import React from 'react'
import ArtistCam from '../ArtistCam'
import FanCam from '../FanCam'
import SubtitleBar from '../SubtitleBar'

interface VideoSectionProps {
  camOn: boolean
  stream: MediaStream | null
  translationOn: boolean
}

const VideoSection: React.FC<VideoSectionProps> = ({
  camOn,
  stream,
  translationOn,
}) => {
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
        <ArtistCam />
        <FanCam camOn={camOn} stream={stream} />
      </div>

      <SubtitleBar translationOn={translationOn} />
    </div>
  )
}

export default VideoSection

import React, { useRef, useEffect } from 'react'

interface FanCamProps {
  camOn: boolean
  stream: MediaStream | null
}

const FanCam: React.FC<FanCamProps> = ({ camOn, stream }) => {
  const videoRef = useRef<HTMLVideoElement>(null)

  // 스트림이 변경될 때 비디오 요소에 연결
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (stream && camOn) {
      console.log('FanCam: 스트림 연결 중...', stream)
      video.srcObject = stream

      // 비디오가 로드되면 재생
      const handleLoadedMetadata = () => {
        console.log('FanCam: 비디오 메타데이터 로드됨')
        video.play().catch((error) => {
          console.error('FanCam: 비디오 재생 오류:', error)
        })
      }

      video.addEventListener('loadedmetadata', handleLoadedMetadata)

      // 이미 메타데이터가 로드된 경우 즉시 재생
      if (video.readyState >= 1) {
        video.play().catch((error) => {
          console.error('FanCam: 비디오 재생 오류:', error)
        })
      }

      return () => {
        video.removeEventListener('loadedmetadata', handleLoadedMetadata)
      }
    } else {
      console.log('FanCam: 스트림 제거')
      video.srcObject = null
    }
  }, [stream, camOn])

  // 디버깅을 위한 로그
  useEffect(() => {
    console.log('FanCam 상태:', { camOn, hasStream: !!stream })
  }, [camOn, stream])

  return (
    <div
      style={{
        flex: 1,
        border: '2px solid #999',
        backgroundColor: camOn ? '#000' : '#f0f0f0',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {camOn && stream ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          onLoadedMetadata={() => {
            console.log('FanCam: 비디오 onLoadedMetadata 호출됨')
          }}
          onCanPlay={() => {
            console.log('FanCam: 비디오 재생 준비됨')
          }}
          onPlay={() => {
            console.log('FanCam: 비디오 재생 시작됨')
          }}
          onError={(e) => {
            console.error('FanCam: 비디오 에러:', e)
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            backgroundColor: '#000',
          }}
        />
      ) : (
        <span style={{ fontSize: '18px', color: '#666' }}>Fan CAM</span>
      )}

      {/* 카메라 상태 표시 */}
      {camOn && stream && (
        <div
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            backgroundColor: 'rgba(76, 175, 80, 0.8)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '10px',
            fontWeight: 'bold',
          }}
        >
          LIVE
        </div>
      )}

      {/* 디버깅 정보 (개발 중에만 표시) */}
      {process.env.NODE_ENV === 'development' && (
        <div
          style={{
            position: 'absolute',
            bottom: '8px',
            left: '8px',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '10px',
          }}
        >
          Cam: {camOn ? 'ON' : 'OFF'} | Stream: {stream ? 'YES' : 'NO'}
        </div>
      )}
    </div>
  )
}

export default FanCam

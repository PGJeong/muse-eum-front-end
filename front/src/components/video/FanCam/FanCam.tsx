// src/components/video/FanCam/FanCam.tsx
import React, { useEffect, useRef } from 'react'
import { useWaitingRoomStore } from '../../../store/useWaitingRoomStore'
import { useArtistVideoRoomStore } from '../../../store/useArtistVideoRoomStore'

interface FanCamProps {
  camOn?: boolean
  stream?: MediaStream | null
  pageType?: 'waiting-room' | 'artist-video-room' | 'fan-video-room'
  onVideoRef?: (ref: HTMLVideoElement | null) => void // 비디오 ref 콜백
}

const FanCam: React.FC<FanCamProps> = ({
  camOn,
  stream,
  pageType = 'waiting-room',
  onVideoRef,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null)

  // 페이지 타입에 따라 다른 Store 사용
  const waitingRoomStore = useWaitingRoomStore()
  const artistVideoRoomStore = useArtistVideoRoomStore()

  // 현재 페이지에 맞는 publisher 선택
  const publisher =
    pageType === 'waiting-room'
      ? waitingRoomStore.publisher
      : artistVideoRoomStore.publisher

  // props가 전달된 경우에만 인터랙티브 모드 (제어 가능)
  const isInteractive = camOn !== undefined && stream !== undefined

  console.log('FanCam - pageType:', pageType)
  console.log('FanCam - isInteractive:', isInteractive)
  console.log('FanCam - publisher:', !!publisher)

  useEffect(() => {
    // 인터랙티브 모드가 아닌 경우 OpenVidu 연결하지 않음
    if (!isInteractive) return

    const videoElement = videoRef.current
    if (!videoElement) return

    if (camOn && publisher) {
      // OpenVidu 퍼블리셔를 비디오 엘리먼트에 연결
      try {
        publisher.addVideoElement(videoElement)
        console.log(
          `${pageType} 팬 OpenVidu 퍼블리셔를 비디오 엘리먼트에 연결됨`,
        )
        
        // 비디오 ref 콜백 호출
        if (onVideoRef) {
          onVideoRef(videoElement)
        }
      } catch (error) {
        console.error(
          `${pageType} 팬 OpenVidu 비디오 엘리먼트 연결 실패:`,
          error,
        )

        // 폴백: 기존 방식으로 스트림 연결
        if (stream) {
          videoElement.srcObject = stream
          videoElement.play().catch(console.error)
        }
      }
    } else if (camOn && stream) {
      // 폴백: 기존 MediaStream 방식
      videoElement.srcObject = stream
      videoElement.play().catch((error) => {
        console.error(`${pageType} 팬 비디오 재생 실패:`, error)
      })
    } else {
      // 카메라가 꺼져있을 때
      videoElement.srcObject = null
    }

    // 컴포넌트 언마운트 시 정리
    return () => {
      if (videoElement) {
        videoElement.srcObject = null
      }
      
      // 비디오 ref 해제 콜백
      if (onVideoRef) {
        onVideoRef(null)
      }
    }
  }, [camOn, stream, publisher, isInteractive, pageType, onVideoRef])

  // 아티스트 영상통화방에서 인터랙티브하지 않은 경우 (팬 영상 보기 전용)
  if (pageType === 'artist-video-room' && !isInteractive) {
    return (
      <div
        style={{
          flex: 1,
          backgroundColor: '#000',
          borderRadius: '8px',
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '200px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            textAlign: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '15px',
              fontSize: '24px',
            }}
          >
            👤
          </div>
          <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>
            팬이 연결을 기다리는 중...
          </p>
        </div>

        {/* 팬 카메라 라벨 */}
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            left: '10px',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
          }}
        >
          팬
        </div>
      </div>
    )
  }

  // 인터랙티브 모드 (제어 가능한 모드)
  return (
    <div
      style={{
        flex: 1,
        backgroundColor: '#000',
        borderRadius: '8px',
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '200px',
      }}
    >
      {camOn ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'scaleX(-1)', // 셀프카메라처럼 좌우 반전
          }}
        />
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            textAlign: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '15px',
              fontSize: '24px',
            }}
          >
            📷
          </div>
          <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>
            {pageType === 'waiting-room'
              ? '카메라가 꺼져 있습니다'
              : '팬 카메라가 꺼져 있습니다'}
          </p>
        </div>
      )}

      {/* 연결 상태 표시 */}
      {isInteractive && (
        <div
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
          }}
        >
          {publisher ? 'OpenVidu 연결됨' : '연결 대기 중...'}
        </div>
      )}

      {/* 카메라 라벨 */}
      <div
        style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '12px',
        }}
      >
        {pageType === 'waiting-room' ? '나' : '팬'}
      </div>
    </div>
  )
}

export default FanCam

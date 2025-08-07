// src/components/video/ArtistCam/ArtistCam.tsx
import React, { useEffect, useRef } from 'react'
import { useArtistVideoRoomStore } from '../../../store/useArtistVideoRoomStore'
import juyeonImage from '../../../assets/juyeon.jpg'

interface ArtistCamProps {
  camOn?: boolean
  stream?: MediaStream | null
}

const ArtistCam: React.FC<ArtistCamProps> = ({ camOn, stream }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { publisher } = useArtistVideoRoomStore()

  // props가 전달된 경우 (아티스트 영상통화방)에만 OpenVidu 연결
  const isInteractive = camOn !== undefined && stream !== undefined

  useEffect(() => {
    // 인터랙티브 모드가 아닌 경우 (대기실) OpenVidu 연결하지 않음
    if (!isInteractive) return

    const videoElement = videoRef.current
    if (!videoElement) return

    if (camOn && publisher) {
      // OpenVidu 퍼블리셔를 비디오 엘리먼트에 연결
      try {
        publisher.addVideoElement(videoElement)
        console.log('아티스트 OpenVidu 퍼블리셔를 비디오 엘리먼트에 연결됨')
      } catch (error) {
        console.error('아티스트 OpenVidu 비디오 엘리먼트 연결 실패:', error)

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
        console.error('아티스트 비디오 재생 실패:', error)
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
    }
  }, [camOn, stream, publisher, isInteractive])

  // 대기실에서는 기본 이미지 표시
  if (!isInteractive) {
    return (
      <div
        style={{
          flex: 1,
          border: '2px solid #999',
          backgroundColor: '#f0f0f0',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {/* 기본 아티스트 이미지 */}
        <img
          src={juyeonImage}
          alt="Artist Juyeon"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
            const fallback = e.currentTarget.nextElementSibling as HTMLElement
            if (fallback) {
              fallback.style.display = 'flex'
            }
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
        {/* 이미지 로드 실패 시 폴백 */}
        <div
          style={{
            display: 'none',
            width: '100%',
            height: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            color: '#666',
            backgroundColor: '#f0f0f0',
          }}
        >
          Artist CAM
        </div>
      </div>
    )
  }

  // 아티스트 영상통화방에서는 실시간 비디오 표시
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
            아티스트 카메라가 꺼져 있습니다
          </p>
        </div>
      )}

      {/* 연결 상태 표시 */}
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

      {/* 아티스트 카메라 라벨 */}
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
        아티스트
      </div>
    </div>
  )
}

export default ArtistCam

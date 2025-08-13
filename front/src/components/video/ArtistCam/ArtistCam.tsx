// src/components/video/ArtistCam/ArtistCam.tsx
import React, { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useArtistVideoRoomStore } from '../../../store/useArtistVideoRoomStore'
import { useVideoRoomStore } from '../../../store/useVideoRoomStore'
import juyeonImage from '../../../assets/juyeon.jpg'
import { Subscriber } from 'openvidu-browser'

interface ArtistCamProps {
  camOn?: boolean
  stream?: MediaStream | null
  pageType?: string // 🆕 페이지 타입 추가
  onVideoRef?: (ref: HTMLVideoElement | null) => void // 비디오 ref 콜백
}

const ArtistCam: React.FC<ArtistCamProps> = ({ camOn, stream, onVideoRef }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const location = useLocation()

  // 🆕 현재 페이지에 따라 올바른 스토어 사용
  const isFanPage = location.pathname.startsWith('/video-room')
  const fanStore = useVideoRoomStore()
  const artistStore = useArtistVideoRoomStore()

  const currentStore = isFanPage ? fanStore : artistStore
  const { session } = currentStore

  // 🆕 상대방 subscriber 상태
  const [otherParticipantSubscriber, setOtherParticipantSubscriber] =
    useState<Subscriber | null>(null)
  const [isOtherParticipantConnected, setIsOtherParticipantConnected] =
    useState(false)

  // props가 전달된 경우 (영상통화방)에만 OpenVidu 연결
  const isInteractive = camOn !== undefined && stream !== undefined

  // 🆕 OpenVidu 세션에서 상대방 스트림 구독
  useEffect(() => {
    if (!session || !isInteractive) return

    console.log('ArtistCam - OpenVidu 세션 리스너 설정 시작')

    // 새로운 스트림 생성 시 (상대방 입장)
    const handleStreamCreated = (event: any) => {
      console.log('ArtistCam - 새로운 스트림 감지:', event.stream)

      // 자신의 스트림이 아닌 경우에만 구독
      if (
        event.stream.connection.connectionId !==
        session.connection?.connectionId
      ) {
        console.log('ArtistCam - 상대방 스트림 구독 시작')

        try {
          const subscriber = session.subscribe(event.stream, undefined)
          setOtherParticipantSubscriber(subscriber)
          setIsOtherParticipantConnected(true)

          console.log('ArtistCam - 상대방 스트림 구독 성공')
        } catch (error) {
          console.error('ArtistCam - 스트림 구독 실패:', error)
        }
      }
    }

    // 스트림 삭제 시 (상대방 퇴장)
    const handleStreamDestroyed = (event: any) => {
      console.log('ArtistCam - 스트림 삭제됨:', event.stream)

      if (
        event.stream.connection.connectionId !==
        session.connection?.connectionId
      ) {
        setOtherParticipantSubscriber(null)
        setIsOtherParticipantConnected(false)
        console.log('ArtistCam - 상대방 연결 해제됨')
      }
    }

    // 이벤트 리스너 등록
    session.on('streamCreated', handleStreamCreated)
    session.on('streamDestroyed', handleStreamDestroyed)

    // 이미 존재하는 스트림 확인
    session.remoteConnections.forEach((connection: any) => {
      if (connection.stream) {
        handleStreamCreated({ stream: connection.stream })
      }
    })

    // 정리
    return () => {
      session.off('streamCreated', handleStreamCreated)
      session.off('streamDestroyed', handleStreamDestroyed)
    }
  }, [session, isInteractive])

  // 🆕 subscriber를 비디오 엘리먼트에 연결
  useEffect(() => {
    const videoElement = videoRef.current
    if (!videoElement || !otherParticipantSubscriber) return

    try {
      otherParticipantSubscriber.addVideoElement(videoElement)
      console.log('ArtistCam - subscriber를 비디오 엘리먼트에 연결됨')
      
      // 비디오 ref 콜백 호출
      if (onVideoRef) {
        onVideoRef(videoElement)
      }
    } catch (error) {
      console.error('ArtistCam - subscriber 비디오 엘리먼트 연결 실패:', error)
    }

    return () => {
      try {
        if (otherParticipantSubscriber) {
          // addVideoElement로 연결했으므로 정리 시에는 별도 처리 불필요
          console.log('ArtistCam - subscriber 연결 정리')
        }
        
        // 비디오 ref 해제 콜백
        if (onVideoRef) {
          onVideoRef(null)
        }
      } catch (error) {
        console.error('ArtistCam - subscriber 정리 실패:', error)
      }
    }
  }, [otherParticipantSubscriber, onVideoRef])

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

  // 영상통화방에서는 실시간 비디오 표시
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
      {isOtherParticipantConnected && otherParticipantSubscriber ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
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
            {session ? '상대방을 기다리는 중...' : '연결 대기 중...'}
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
        {isOtherParticipantConnected ? '아티스트 연결됨' : '연결 대기 중...'}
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

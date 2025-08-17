// src/components/video/FanCam/FanCam.tsx
import React, { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useWaitingRoomStore } from '../../../store/useWaitingRoomStore'
import { useArtistVideoRoomStore } from '../../../store/useArtistVideoRoomStore'
import { useVideoRoomStore } from '../../../store/useVideoRoomStore'
import { Subscriber } from 'openvidu-browser'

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
  const location = useLocation()

  // 페이지 타입에 따라 다른 Store 사용
  const waitingRoomStore = useWaitingRoomStore()
  const artistVideoRoomStore = useArtistVideoRoomStore()
  const fanVideoRoomStore = useVideoRoomStore()

  // 🆕 현재 페이지에 따라 올바른 스토어 선택
  const isArtistPage = location.pathname.startsWith('/artist-video-room')
  
  // 현재 페이지에 맞는 publisher와 session 선택
  const publisher =
    pageType === 'waiting-room'
      ? waitingRoomStore.publisher
      : pageType === 'fan-video-room'
      ? fanVideoRoomStore.publisher
      : artistVideoRoomStore.publisher
  
  const session = isArtistPage ? artistVideoRoomStore.session : fanVideoRoomStore.session

  // 🆕 원격 팬 subscriber 상태 (아티스트 페이지에서 사용)
  const [remoteFanSubscriber, setRemoteFanSubscriber] = useState<Subscriber | null>(null)
  const [isRemoteFanConnected, setIsRemoteFanConnected] = useState(false)

  // props가 전달된 경우에만 인터랙티브 모드 (제어 가능)
  const isInteractive = camOn !== undefined && stream !== undefined
  // 아티스트 페이지에서 팬 영상을 보는 경우
  const isRemoteStream = pageType === 'artist-video-room' && !isInteractive

  console.log('FanCam - pageType:', pageType)
  console.log('FanCam - isInteractive:', isInteractive)
  console.log('FanCam - isRemoteStream:', isRemoteStream)
  console.log('FanCam - publisher:', !!publisher)
  console.log('FanCam - session:', !!session)

  // 🆕 OpenVidu 세션에서 원격 팬 스트림 구독 (아티스트 페이지에서만)
  useEffect(() => {
    if (!session || !isRemoteStream) {
      console.log('FanCam - 원격 스트림 모드가 아님 또는 세션 없음')
      return
    }

    console.log('FanCam - OpenVidu 세션 리스너 설정 시작 (원격 팬 스트림)')

    // 새로운 스트림 생성 시 (팬 입장)
    const handleStreamCreated = (event: any) => {
      console.log('FanCam - 새로운 스트림 감지:', event.stream)

      // 자신의 스트림이 아닌 경우에만 구독
      if (event.stream.connection.connectionId !== session.connection?.connectionId) {
        console.log('FanCam - 원격 팬 스트림 구독 시작')
        try {
          const subscriber = session.subscribe(event.stream, undefined)
          setRemoteFanSubscriber(subscriber)
          setIsRemoteFanConnected(true)
          console.log('FanCam - 원격 팬 스트림 구독 성공')
        } catch (error) {
          console.error('FanCam - 스트림 구독 실패:', error)
        }
      }
    }

    // 스트림 삭제 시 (팬 퇴장)
    const handleStreamDestroyed = (event: any) => {
      console.log('FanCam - 스트림 삭제됨:', event.stream)
      if (event.stream.connection.connectionId !== session.connection?.connectionId) {
        setRemoteFanSubscriber(null)
        setIsRemoteFanConnected(false)
        console.log('FanCam - 원격 팬 연결 해제됨')
      }
    }

    // 이벤트 리스너 등록
    session.on('streamCreated', handleStreamCreated)
    session.on('streamDestroyed', handleStreamDestroyed)

    // 이미 존재하는 스트림 확인
    const remoteStreams = (session as any).remoteStreams || []
    const subscribers = (session as any).subscribers || []
    
    console.log('FanCam - 기존 remoteStreams 확인:', remoteStreams.length)
    console.log('FanCam - 기존 subscribers 확인:', subscribers.length)

    if (remoteStreams.length > 0) {
      console.log('FanCam - 기존 remoteStream 발견, 구독 시도')
      handleStreamCreated({ stream: remoteStreams[0] })
    } else if (subscribers.length > 0) {
      console.log('FanCam - 기존 subscriber 발견, 직접 연결')
      setRemoteFanSubscriber(subscribers[0])
      setIsRemoteFanConnected(true)
    }

    // 세션 연결 후 재확인
    const delayedCheck = setTimeout(() => {
      const subs = (session as any).subscribers || []
      if (subs.length > 0 && !remoteFanSubscriber) {
        console.log('FanCam - 지연 확인에서 subscriber 발견')
        setRemoteFanSubscriber(subs[0])
        setIsRemoteFanConnected(true)
      }
    }, 1000)

    // 정리
    return () => {
      clearTimeout(delayedCheck)
      session.off('streamCreated', handleStreamCreated)
      session.off('streamDestroyed', handleStreamDestroyed)
    }
  }, [session, isRemoteStream, remoteFanSubscriber])

  // 🆕 원격 subscriber를 비디오 엘리먼트에 연결
  useEffect(() => {
    if (!isRemoteStream || !remoteFanSubscriber) return
    
    const videoElement = videoRef.current
    if (!videoElement) return

    try {
      remoteFanSubscriber.addVideoElement(videoElement)
      console.log('FanCam - 원격 subscriber를 비디오 엘리먼트에 연결됨')
      if (onVideoRef) {
        onVideoRef(videoElement)
      }
    } catch (error) {
      console.error('FanCam - 원격 subscriber 비디오 엘리먼트 연결 실패:', error)
    }

    return () => {
      if (onVideoRef) {
        onVideoRef(null)
      }
    }
  }, [remoteFanSubscriber, isRemoteStream, onVideoRef])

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

  // 아티스트 영상통화방에서 원격 팬 스트림 보기
  if (isRemoteStream) {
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
        {isRemoteFanConnected && remoteFanSubscriber ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scaleX(-1)', // 모든 곳에서 좌우반전 적용 (거울 모드)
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
              👤
            </div>
            <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>
              {session ? '팬을 기다리는 중...' : '연결 대기 중...'}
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
          {isRemoteFanConnected ? '팬 연결됨' : '연결 대기 중...'}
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

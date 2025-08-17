// src/components/video/ArtistCam/ArtistCam.tsx
import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useArtistVideoRoomStore } from '../../../store/useArtistVideoRoomStore'
import { useVideoRoomStore } from '../../../store/useVideoRoomStore'
import juyeonImage from '../../../assets/juyeon.jpg'
import { Subscriber } from 'openvidu-browser'
import { eventAPI } from '../../../api/event'

interface ArtistCamProps {
  camOn?: boolean
  stream?: MediaStream | null
  pageType?: 'waiting-room' | 'artist-video-room' | 'fan-video-room' // 🆕 페이지 타입
  onVideoRef?: (ref: HTMLVideoElement | null) => void // 비디오 ref 콜백
}

const ArtistCam: React.FC<ArtistCamProps> = ({ camOn, stream, pageType, onVideoRef }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const location = useLocation()
  const { eventId } = useParams<{ eventId: string }>()
  
  // 그룹 이미지 상태
  const [groupImage, setGroupImage] = useState<string | null>(null)
  const [isLoadingImage, setIsLoadingImage] = useState(false)

  // 🆕 현재 페이지에 따라 올바른 스토어 사용
  const isFanPage = location.pathname.startsWith('/video-room')
  const isArtistPage = location.pathname.startsWith('/artist-video-room')
  const fanStore = useVideoRoomStore()
  const artistStore = useArtistVideoRoomStore()

  console.log('ArtistCam - 현재 경로:', location.pathname)
  console.log('ArtistCam - 팬 페이지 여부:', isFanPage)
  console.log('ArtistCam - 아티스트 페이지 여부:', isArtistPage)

  const currentStore = isFanPage ? fanStore : artistStore
  const { session } = currentStore
  
  console.log('ArtistCam - 사용 중인 스토어:', isFanPage ? 'fanStore' : 'artistStore')
  console.log('ArtistCam - 세션 존재 여부:', !!session)

  // 🆕 상대방 subscriber 상태
  const [otherParticipantSubscriber, setOtherParticipantSubscriber] =
    useState<Subscriber | null>(null)
  const [isOtherParticipantConnected, setIsOtherParticipantConnected] =
    useState(false)
    
  // 페이지 타입에 따라 동작 결정
  // fan-video-room: 팬이 보는 아티스트 영상 (원격 스트림 구독)
  // artist-video-room: 아티스트가 자신의 영상을 송출 (로컬 스트림)
  // waiting-room: 대기실 (기본 이미지)
  const isRemoteStream = pageType === 'fan-video-room' // 팬 페이지에서 아티스트 영상 보기
  const isLocalStream = pageType === 'artist-video-room' && camOn !== undefined && stream !== undefined // 아티스트가 자신의 영상 송출
  const isWaitingRoom = pageType === 'waiting-room' || (!pageType && camOn === undefined && stream === undefined) // 대기실
  
  console.log('ArtistCam - pageType:', pageType)
  console.log('ArtistCam - isRemoteStream:', isRemoteStream)
  console.log('ArtistCam - isLocalStream:', isLocalStream)
  console.log('ArtistCam - isWaitingRoom:', isWaitingRoom)

  // 이벤트 이미지 로드
  useEffect(() => {
    if (isWaitingRoom && eventId && !groupImage && !isLoadingImage) {
      setIsLoadingImage(true)
      eventAPI.getEvent(eventId)
        .then(response => {
          if (response.isSuccess && response.result.imageUrl) {
            setGroupImage(response.result.imageUrl)
          }
        })
        .catch(error => {
          console.error('이벤트 이미지 로드 실패:', error)
        })
        .finally(() => {
          setIsLoadingImage(false)
        })
    }
  }, [isWaitingRoom, eventId, groupImage, isLoadingImage])

  // 🆕 OpenVidu 세션에서 상대방 스트림 구독 (팬 페이지에서만)
  useEffect(() => {
    console.log('🔍 ArtistCam - useEffect 시작')
    console.log('🔍 ArtistCam - session 존재:', !!session)
    console.log('🔍 ArtistCam - isRemoteStream:', isRemoteStream)
    
    if (!session) {
      console.log('❌ ArtistCam - 세션이 없어서 종료')
      return
    }
    
    if (!isRemoteStream) {
      console.log('❌ ArtistCam - 원격 스트림 모드가 아님 (pageType:', pageType, ') - 종료')
      return
    }

    console.log('✅ ArtistCam - OpenVidu 세션 리스너 설정 시작')
    console.log('🔍 ArtistCam - 현재 세션 상태:', {
      sessionId: (session as any).sessionId,
      connection: session.connection?.connectionId,
      connectionExists: !!session.connection,
      sessionObject: session
    })

    // 새로운 스트림 생성 시 (상대방 입장)
    const handleStreamCreated = (event: any) => {
      console.log('ArtistCam - 새로운 스트림 감지:', event.stream)
      console.log('ArtistCam - 스트림 연결 ID:', event.stream.connection.connectionId)
      console.log('ArtistCam - 내 연결 ID:', session.connection?.connectionId)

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

          // 🆕 아티스트 페이지에서 팬 입장 시 타이머 시작
          if (isArtistPage && artistStore.setHasFanInSession) {
            artistStore.setHasFanInSession(true)
            console.log('ArtistCam - 팬 입장으로 타이머 시작')
          }

          console.log('ArtistCam - 상대방 스트림 구독 성공:', subscriber)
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
        
        // 🆕 아티스트 페이지에서 팬 퇴장 시 타이머 정지
        if (isArtistPage && artistStore.setHasFanInSession) {
          artistStore.setHasFanInSession(false)
          console.log('ArtistCam - 팬 퇴장으로 타이머 정지')
        }
        
        console.log('ArtistCam - 상대방 연결 해제됨')
      }
    }

    // 이벤트 리스너 등록
    session.on('streamCreated', handleStreamCreated)
    session.on('streamDestroyed', handleStreamDestroyed)

    // 세션이 완전히 연결되었는지 확인
    if (!session.connection) {
      console.log('ArtistCam - 세션이 아직 연결되지 않음, 1초 후 재시도')
      const retryTimer = setTimeout(() => {
        if (session.connection) {
          console.log('ArtistCam - 세션 연결 확인, 리스너 재설정')
          // 강제로 useEffect 재실행을 위해 상태 업데이트
        }
      }, 1000)
      return () => clearTimeout(retryTimer)
    }

    // 이미 존재하는 스트림 확인 (여러 방법으로 시도)
    const remoteStreams = (session as any).remoteStreams || []
    const subscribers = (session as any).subscribers || []
    const remoteConnections = (session as any).remoteConnections || new Map()
    
    console.log('🔍 ArtistCam - 기존 스트림 상태 확인:')
    console.log('  - remoteStreams:', remoteStreams.length)
    console.log('  - subscribers:', subscribers.length)
    console.log('  - remoteConnections:', remoteConnections.size)
    console.log('  - streamManagers:', session.streamManagers?.length || 0)

    // 방법 1: remoteStreams에서 확인
    if (remoteStreams.length > 0) {
      console.log('✅ ArtistCam - remoteStreams에서 스트림 발견, 구독 시도')
      handleStreamCreated({ stream: remoteStreams[0] })
    } 
    // 방법 2: subscribers에서 확인
    else if (subscribers.length > 0) {
      console.log('✅ ArtistCam - subscribers에서 발견, 직접 연결')
      setOtherParticipantSubscriber(subscribers[0])
      setIsOtherParticipantConnected(true)
    }
    // 방법 3: remoteConnections에서 스트림 추출
    else if (remoteConnections.size > 0) {
      console.log('✅ ArtistCam - remoteConnections에서 스트림 추출 시도')
      remoteConnections.forEach((connection: any, connectionId: string) => {
        console.log('🔍 ArtistCam - 연결 확인:', connectionId, connection)
        // connection에서 스트림을 찾아서 구독
        if (connection.stream) {
          console.log('✅ ArtistCam - remoteConnection에서 스트림 발견!')
          handleStreamCreated({ stream: connection.stream })
        } else {
          console.log('❌ ArtistCam - 연결에 스트림이 없음')
        }
      })
    }
    // 방법 4: streamManagers에서 확인
    else if (session.streamManagers && session.streamManagers.length > 0) {
      console.log('✅ ArtistCam - streamManagers에서 확인')
      session.streamManagers.forEach((streamManager: any) => {
        console.log('🔍 ArtistCam - streamManager 확인:', streamManager)
        if (streamManager.stream && streamManager.stream.connection.connectionId !== session.connection?.connectionId) {
          console.log('✅ ArtistCam - streamManager에서 원격 스트림 발견!')
          handleStreamCreated({ stream: streamManager.stream })
        }
      })
    } else {
      console.log('❌ ArtistCam - 어떤 방법으로도 기존 스트림을 찾을 수 없음')
    }

    // 백업: 1초 후 재확인
    const delayedCheck = setTimeout(() => {
      console.log('🔍 ArtistCam - 1초 후 재확인 시작')
      const newSubscribers = (session as any).subscribers || []
      const newRemoteConnections = (session as any).remoteConnections || new Map()
      
      console.log('🔍 ArtistCam - 재확인 결과:')
      console.log('  - subscribers:', newSubscribers.length)
      console.log('  - remoteConnections:', newRemoteConnections.size)
      console.log('  - 현재 otherParticipantSubscriber:', !!otherParticipantSubscriber)
      
      if (newSubscribers.length > 0) {
        console.log('✅ ArtistCam - 지연 확인에서 subscriber 발견')
        setOtherParticipantSubscriber(newSubscribers[0])
        setIsOtherParticipantConnected(true)
      } else if (newRemoteConnections.size > 0) {
        console.log('✅ ArtistCam - 지연 확인에서 remoteConnections 재시도')
        let foundStream = false
        newRemoteConnections.forEach((connection: any) => {
          if (connection.stream && !foundStream) {
            foundStream = true
            handleStreamCreated({ stream: connection.stream })
          }
        })
      }
    }, 1000)

    // 정리
    return () => {
      clearTimeout(delayedCheck)
      session.off('streamCreated', handleStreamCreated)
      session.off('streamDestroyed', handleStreamDestroyed)
    }
  }, [session, isRemoteStream])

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

  // 🆕 로컬 스트림 표시 (아티스트가 자신의 영상 송출)
  useEffect(() => {
    if (!isLocalStream) return
    
    const videoElement = videoRef.current
    if (!videoElement) return

    if (camOn && stream) {
      videoElement.srcObject = stream
      videoElement.play().catch(console.error)
      if (onVideoRef) onVideoRef(videoElement)
    } else {
      videoElement.srcObject = null
      if (onVideoRef) onVideoRef(null)
    }

    return () => {
      if (videoElement) videoElement.srcObject = null
      if (onVideoRef) onVideoRef(null)
    }
  }, [isLocalStream, camOn, stream, onVideoRef])

  // 대기실에서는 기본 이미지 표시
  if (isWaitingRoom) {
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
        {/* 이벤트 이미지 또는 기본 아티스트 이미지 */}
        <img
          src={groupImage || juyeonImage}
          alt="Event Image"
          onError={(e) => {
            // 이벤트 이미지 로드 실패 시 기본 이미지로 폴백
            if (e.currentTarget.src !== juyeonImage) {
              e.currentTarget.src = juyeonImage
            } else {
              // 기본 이미지도 실패 시 텍스트 표시
              e.currentTarget.style.display = 'none'
              const fallback = e.currentTarget.nextElementSibling as HTMLElement
              if (fallback) {
                fallback.style.display = 'flex'
              }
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

  // 아티스트가 자신의 영상을 송출하는 경우 (artist-video-room)
  if (isLocalStream) {
    return (
      <div
        style={{
          flex: 1,
          backgroundColor: camOn ? '#000' : '#333',
          borderRadius: '8px',
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '200px',
        }}
      >
        {camOn && stream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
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
              📷
            </div>
            <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>
              카메라 꺼짐
            </p>
          </div>
        )}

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
          내 카메라
        </div>
      </div>
    )
  }

  // 팬이 보는 아티스트의 원격 영상 (fan-video-room)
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

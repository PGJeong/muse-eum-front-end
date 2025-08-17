import React, { useEffect, useState } from 'react'
import { useParams, useLocation } from 'react-router-dom'
import logoImage from '../../../assets/muse-eum-black.png'
import { useTimer } from '../../../hooks/useTimer'
import { eventAPI } from '../../../api/event'
import { useArtistVideoRoomStore } from '../../../store/useArtistVideoRoomStore'

interface HeaderProps {
  rightTopElement?: React.ReactNode
}

const Header: React.FC<HeaderProps> = ({ rightTopElement }) => {
  const location = useLocation()
  const { eventId } = useParams<{ eventId: string }>()
  const [eventName, setEventName] = useState<string>('')
  
  // 아티스트 페이지인지 확인
  const isArtistPage = location.pathname.startsWith('/artist-video-room')
  
  // 아티스트 페이지에서는 팬 입장 여부에 따라 타이머 시작
  const { hasFanInSession } = useArtistVideoRoomStore()
  const shouldStartTimer = isArtistPage ? hasFanInSession : true
  
  const currentTime = useTimer(shouldStartTimer)

  useEffect(() => {
    const fetchEventName = async () => {
      if (!eventId) {
        console.error('eventId is not available')
        return
      }

      try {
        const response = await eventAPI.getEvent(eventId)
        setEventName(response.result.name)
      } catch (error) {
        console.error('Failed to fetch event name:', error)
      }
    }

    fetchEventName()
  }, [eventId])

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 20px',
        backgroundColor: 'white',
        borderBottom: '2px solid #ddd',
        height: '75px',
        flexShrink: 0,
        position: 'relative',
      }}
    >
      {/* 로고 */}
      <div
        style={{
          border: '2px solid #fff',
          padding: '6px 12px',
          flexShrink: 0,
        }}
      >
        <img
          src={logoImage}
          alt="MUSE:EUM"
          style={{
            height: '35px',
            width: 'auto',
            margin: 0,
            objectFit: 'contain',
          }}
        />
      </div>

      {/* 중앙 정보 */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          zIndex: 45,
        }}
      >
        <div
          style={{
            padding: '3px 10px',
            marginBottom: '3px',
            fontSize: '11px',
            whiteSpace: 'nowrap',
            color: '#31003C'
          }}
        >
          {eventName || 'Loading...'}
        </div>
        <div
          data-tutorial="timer"
          style={{
            border: '2px solid #31003C',
            padding: '6px 8px !important',
            fontSize: '20px',
            fontWeight: 'bold',
            width: '100px',
            backgroundColor: 'white',
            display: 'inline-block',
            position: 'relative',
            zIndex: 45,
          }}
        >
          {currentTime}
        </div>
      </div>

      {/* 우측 상단 요소 (각 페이지에서 주입) */}
      {rightTopElement && (
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          {rightTopElement}
        </div>
      )}
    </div>
  )
}

export default Header

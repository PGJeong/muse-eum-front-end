import React, { useEffect, useState } from 'react'
import logoImage from '../../../assets/muse-eum-black.png'
import { useTimer } from '../../../hooks/useTimer'
import { eventAPI } from '../../../api/event'

interface HeaderProps {
  rightTopElement?: React.ReactNode
}

const Header: React.FC<HeaderProps> = ({ rightTopElement }) => {
  const currentTime = useTimer()
  const [eventName, setEventName] = useState<string>('')

  useEffect(() => {
    const fetchEventName = async () => {
      try {
        const response = await eventAPI.getMyEvents()
        if (response.result.content && response.result.content.length > 0) {
          // ONGOING 상태인 첫 번째 이벤트를 찾고, 없으면 첫 번째 이벤트 사용
          const ongoingEvent = response.result.content.find(
            event => event.status === 'ONGOING'
          )
          const selectedEvent = ongoingEvent || response.result.content[0]
          setEventName(selectedEvent.name)
        }
      } catch (error) {
        console.error('Failed to fetch event name:', error)
      }
    }

    fetchEventName()
  }, [])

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
            padding: '6px 16px',
            fontSize: '20px',
            fontWeight: 'bold',
            backgroundColor: 'white',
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

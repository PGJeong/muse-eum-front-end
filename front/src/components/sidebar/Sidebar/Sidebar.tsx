import React from 'react'
import { useLocation } from 'react-router-dom'
import ScriptSection from '../ScriptSection'
import ChatSection from '../ChatSection.tsx'
import FanInfoSection from '../FanInfoSection.tsx'

const Sidebar: React.FC = () => {
  const location = useLocation()
  const isArtistRoom = location.pathname === '/artist-video-room'

  // 임시 테스트용 하드코딩 값 (나중에 실제 데이터로 교체 필요)
  const eventId = 11
  const artists = '태희의 팬사인회'

  return (
    <div
      style={{
        width: '300px',
        minWidth: '300px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      {isArtistRoom ? (
        <FanInfoSection />
      ) : (
        <ScriptSection eventId={eventId} artists={artists} />
      )}
      <ChatSection />
    </div>
  )
}

export default Sidebar

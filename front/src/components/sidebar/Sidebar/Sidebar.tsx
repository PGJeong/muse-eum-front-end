import React from 'react'
import { useLocation, useParams } from 'react-router-dom'
import ScriptSection from '../ScriptSection'
import ChatSection from '../ChatSection.tsx'
import FanInfoSection from '../FanInfoSection.tsx'
import { useVideoRoomStore } from '../../../store/useVideoRoomStore'
import { useArtistVideoRoomStore } from '../../../store/useArtistVideoRoomStore'

const Sidebar: React.FC = () => {
  const location = useLocation()
  const { eventId } = useParams<{ eventId: string }>()
  
  // 영상통화에서 현재 아티스트 UUID 가져오기
  const { chatPeerUuid: fanVideoPeer } = useVideoRoomStore()
  const { chatPeerUuid: artistVideoPeer } = useArtistVideoRoomStore()
  
  // 현재 아티스트 UUID 결정 (팬 영상통화에서는 chatPeerUuid가 아티스트 UUID)
  const currentArtistUuid = fanVideoPeer || artistVideoPeer || 
                           sessionStorage.getItem('currentArtistUuid') || undefined

  // 아티스트 영상통화방인지 확인
  const isArtistRoom = location.pathname.startsWith('/artist-video-room')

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
        <ScriptSection 
          eventId={eventId ? parseInt(eventId) : undefined} 
          currentArtistUuid={currentArtistUuid}
        />
      )}
      <ChatSection />
    </div>
  )
}

export default Sidebar

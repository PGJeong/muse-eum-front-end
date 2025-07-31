import React from 'react'
import { useLocation } from 'react-router-dom'
import ScriptSection from '../ScriptSection'
import ChatSection from '../ChatSection.tsx'
import FanInfoSection from '../FanInfoSection.tsx'

const Sidebar: React.FC = () => {
  const location = useLocation()
  const isArtistRoom = location.pathname === '/artist-video-room'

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
      {isArtistRoom ? <FanInfoSection /> : <ScriptSection />}
      <ChatSection />
    </div>
  )
}

// const Sidebar: React.FC = () => {
//   return (
//     <div
//       style={{
//         width: '300px',
//         minWidth: '300px',
//         display: 'flex',
//         flexDirection: 'column',
//         gap: '8px',
//       }}
//     >
//       <ScriptSection />
//       <ChatSection />
//     </div>
//   )
// }

export default Sidebar

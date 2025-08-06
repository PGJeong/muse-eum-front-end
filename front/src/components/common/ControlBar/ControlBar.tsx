import React from 'react'
import { useLocation } from 'react-router-dom' // 추가: 현재 경로 확인을 위한 hook

interface ControlBarProps {
  micOn: boolean
  camOn: boolean
  translationOn: boolean
  sidebarOpen: boolean
  setMicOn: (value: boolean) => void
  // setCamOn: (value: boolean) => void
  setTranslationOn: (value: boolean) => void
  setSidebarOpen: (value: boolean) => void
  setPhotoModeOpen: (value: boolean) => void
  toggleCamera: () => Promise<void>
  onReport?: () => void // 추가: 신고 버튼 클릭 핸들러 (선택적)
}

const ControlBar: React.FC<ControlBarProps> = ({
  micOn,
  camOn,
  translationOn,
  sidebarOpen,
  setMicOn,
  // setCamOn,
  setTranslationOn,
  setSidebarOpen,
  setPhotoModeOpen,
  toggleCamera,
  onReport,
}) => {
  const location = useLocation()
  const isArtistVideoRoom = location.pathname.startsWith('/artist-video-room')

  const handleReport = () => {
    if (onReport) {
      onReport()
    } else {
      // 기본 신고 처리 로직
      alert('신고 기능이 실행됩니다.')
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 20px',
        backgroundColor: '#e9e9e9',
        borderTop: '2px solid #ddd',
        height: '75px',
        flexShrink: 0,
      }}
    >
      {/* 좌측 컨트롤 */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => setMicOn(!micOn)}
          style={{
            border: '2px solid #000',
            padding: '6px 12px',
            backgroundColor: micOn ? '#4CAF50' : 'white',
            color: micOn ? 'white' : 'black',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 'bold',
            minWidth: '60px',
          }}
        >
          MIC
          <br />
          {micOn ? 'On' : 'Off'}
        </button>

        <button
          onClick={toggleCamera}
          style={{
            border: '2px solid #000',
            padding: '6px 12px',
            backgroundColor: camOn ? '#4CAF50' : 'white',
            color: camOn ? 'white' : 'black',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 'bold',
            minWidth: '60px',
          }}
        >
          CAM
          <br />
          {camOn ? 'On' : 'Off'}
        </button>
      </div>

      {/* 중앙 번역 컨트롤 */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          data-tutorial="translation-toggle"
          onClick={() => setTranslationOn(!translationOn)}
          style={{
            border: '1px solid #666',
            padding: '8px 12px',
            backgroundColor: translationOn ? '#2196F3' : 'white',
            color: translationOn ? 'white' : 'black',
            cursor: 'pointer',
            fontSize: '11px',
            textAlign: 'center',
            fontWeight: 'bold',
            minWidth: '70px',
          }}
        >
          실시간
          <br />
          번역 자막
          <br />
          {translationOn ? 'On' : 'Off'}
        </button>

        <button
          data-tutorial="photo-mode"
          onClick={() => setPhotoModeOpen(true)}
          style={{
            border: '1px solid #666',
            padding: '8px 12px',
            backgroundColor: 'white',
            cursor: 'pointer',
            fontSize: '11px',
            textAlign: 'center',
            fontWeight: 'bold',
            minWidth: '70px',
          }}
        >
          실시간
          <br />
          인생네컷
          <br />
          촬영 모드
        </button>
      </div>

      {/* 우측 서비스 */}
      <div style={{ display: 'flex', gap: '10px' }}>
        {isArtistVideoRoom && (
          <button
            onClick={handleReport}
            style={{
              border: '1px solid #666',
              padding: '8px 12px',
              backgroundColor: '#f44336',
              color: 'white',
              cursor: 'pointer',
              fontSize: '11px',
              textAlign: 'center',
              minWidth: '50px',
              fontWeight: 'bold',
            }}
          >
            신고
          </button>
        )}

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            border: '1px solid #666',
            padding: '8px 12px',
            backgroundColor: sidebarOpen ? '#ff9800' : '#4CAF50',
            color: 'white',
            cursor: 'pointer',
            fontSize: '11px',
            textAlign: 'center',
            minWidth: '60px',
            fontWeight: 'bold',
          }}
        >
          Sidebar
          <br />
          {sidebarOpen ? '닫기' : '열기'}
        </button>
      </div>
    </div>
  )
}

export default ControlBar

// =====

// import React from 'react'
// import { useLocation } from 'react-router-dom' // 추가: 현재 경로 확인을 위한 hook

// interface ControlBarProps {
//   micOn: boolean
//   camOn: boolean
//   translationOn: boolean
//   sidebarOpen: boolean
//   setMicOn: (value: boolean) => void
//   // setCamOn: (value: boolean) => void
//   setTranslationOn: (value: boolean) => void
//   setSidebarOpen: (value: boolean) => void
//   setPhotoModeOpen: (value: boolean) => void
//   toggleCamera: () => Promise<void>
//   onReport?: () => void // 추가: 신고 버튼 클릭 핸들러 (선택적)
// }

// const ControlBar: React.FC<ControlBarProps> = ({
//   micOn,
//   camOn,
//   translationOn,
//   sidebarOpen,
//   setMicOn,
//   // setCamOn,
//   setTranslationOn,
//   setSidebarOpen,
//   setPhotoModeOpen,
//   toggleCamera,
//   onReport,
// }) => {
//   const location = useLocation()
//   const isArtistVideoRoom = location.pathname === '/artist-video-room'

//   const handleReport = () => {
//     if (onReport) {
//       onReport()
//     } else {
//       // 기본 신고 처리 로직
//       alert('신고 기능이 실행됩니다.')
//     }
//   }

//   return (
//     <div
//       style={{
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '10px 20px',
//         backgroundColor: '#e9e9e9',
//         borderTop: '2px solid #ddd',
//         height: '75px',
//         flexShrink: 0,
//       }}
//     >
//       {/* 좌측 컨트롤 */}
//       <div style={{ display: 'flex', gap: '10px' }}>
//         <button
//           onClick={() => setMicOn(!micOn)}
//           style={{
//             border: '2px solid #000',
//             padding: '6px 12px',
//             backgroundColor: micOn ? '#4CAF50' : 'white',
//             color: micOn ? 'white' : 'black',
//             cursor: 'pointer',
//             fontSize: '12px',
//             fontWeight: 'bold',
//             minWidth: '60px',
//           }}
//         >
//           MIC
//           <br />
//           {micOn ? 'On' : 'Off'}
//         </button>

//         <button
//           onClick={toggleCamera}
//           style={{
//             border: '2px solid #000',
//             padding: '6px 12px',
//             backgroundColor: camOn ? '#4CAF50' : 'white',
//             color: camOn ? 'white' : 'black',
//             cursor: 'pointer',
//             fontSize: '12px',
//             fontWeight: 'bold',
//             minWidth: '60px',
//           }}
//         >
//           CAM
//           <br />
//           {camOn ? 'On' : 'Off'}
//         </button>
//       </div>

//       {/* 중앙 번역 컨트롤 */}
//       <div style={{ display: 'flex', gap: '10px' }}>
//         <button
//           onClick={() => setTranslationOn(!translationOn)}
//           style={{
//             border: '1px solid #666',
//             padding: '8px 12px',
//             backgroundColor: translationOn ? '#2196F3' : 'white',
//             color: translationOn ? 'white' : 'black',
//             cursor: 'pointer',
//             fontSize: '11px',
//             textAlign: 'center',
//             fontWeight: 'bold',
//             minWidth: '70px',
//           }}
//         >
//           실시간
//           <br />
//           번역 자막
//           <br />
//           {translationOn ? 'On' : 'Off'}
//         </button>

//         <button
//           onClick={() => setPhotoModeOpen(true)}
//           style={{
//             border: '1px solid #666',
//             padding: '8px 12px',
//             backgroundColor: 'white',
//             cursor: 'pointer',
//             fontSize: '11px',
//             textAlign: 'center',
//             fontWeight: 'bold',
//             minWidth: '70px',
//           }}
//         >
//           실시간
//           <br />
//           기념사진
//           <br />
//           촬영 모드
//         </button>
//       </div>

//       {/* 우측 서비스 */}
//       <div style={{ display: 'flex', gap: '10px' }}>
//         {isArtistVideoRoom && (
//           <button
//             onClick={handleReport}
//             style={{
//               border: '1px solid #666',
//               padding: '8px 12px',
//               backgroundColor: '#f44336',
//               color: 'white',
//               cursor: 'pointer',
//               fontSize: '11px',
//               textAlign: 'center',
//               minWidth: '50px',
//               fontWeight: 'bold',
//             }}
//           >
//             신고
//           </button>
//         )}

//         <button
//           onClick={() => setSidebarOpen(!sidebarOpen)}
//           style={{
//             border: '1px solid #666',
//             padding: '8px 12px',
//             backgroundColor: sidebarOpen ? '#ff9800' : '#4CAF50',
//             color: 'white',
//             cursor: 'pointer',
//             fontSize: '11px',
//             textAlign: 'center',
//             minWidth: '60px',
//             fontWeight: 'bold',
//           }}
//         >
//           Sidebar
//           <br />
//           {sidebarOpen ? '닫기' : '열기'}
//         </button>
//       </div>
//     </div>
//   )
// }

// export default ControlBar

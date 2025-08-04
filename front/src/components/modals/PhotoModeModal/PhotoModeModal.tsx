import React from 'react'
import juyeonImage from '../../../assets/juyeon.jpg'
import cameraIcon from '../../../assets/camera.png'

interface PhotoModeModalProps {
  camOn: boolean
  stream: MediaStream | null
  currentPhotoIndex: number
  setCurrentPhotoIndex: (index: number) => void
  resetPhotoMode: () => void
}

const PhotoModeModal: React.FC<PhotoModeModalProps> = ({
  camOn,
  stream,
  currentPhotoIndex,
  setCurrentPhotoIndex,
  resetPhotoMode,
}) => {
  const handleTakePhoto = () => {
    if (currentPhotoIndex < 5) {
      setCurrentPhotoIndex(currentPhotoIndex + 1)
    } else {
      // 5번 촬영 완료 시 모달 닫기
      resetPhotoMode()
    }
  }

  const handleCloseModal = () => {
    resetPhotoMode()
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    // 바깥 영역 클릭 시 모달 닫기
    if (e.target === e.currentTarget) {
      handleCloseModal()
    }
  }

  const handleModalClick = (e: React.MouseEvent) => {
    // 모달 내부 클릭 시 이벤트 전파 중단
    e.stopPropagation()
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={handleBackdropClick}
    >
      <div
        style={{
          backgroundColor: 'white',
          padding: '40px',
          borderRadius: '8px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
          textAlign: 'center',
          minWidth: '700px',
          minHeight: '600px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          position: 'relative',
        }}
        onClick={handleModalClick}
      >
        {/* 2컷 사진 프레임 (5번 촬영 가능) */}
        <div
          style={{
            display: 'flex',
            gap: '4px',
            width: '600px',
            height: '400px',
            border: '3px solid #333',
            padding: '8px',
            backgroundColor: '#f5f5f5',
          }}
        >
          {/* 첫 번째 컷 - Artist CAM */}
          <div
            style={{
              flex: 1,
              backgroundColor: '#d4edda',
              border: '1px solid #999',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#333',
              fontWeight: 'bold',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* 기본 아티스트 이미지 */}
            <img
              src={juyeonImage}
              alt="Artist Juyeon"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.8,
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '8px',
                left: '8px',
                backgroundColor: 'rgba(0,0,0,0.6)',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
              }}
            >
              Artist CAM
            </div>
          </div>

          {/* 두 번째 컷 - Fan CAM */}
          <div
            style={{
              flex: 1,
              backgroundColor: camOn && stream ? '#000' : '#cce5ff',
              border: '1px solid #999',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#333',
              fontWeight: 'bold',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {camOn && stream ? (
              <video
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
                ref={(video) => {
                  if (video && stream) {
                    console.log(
                      'PhotoModeModal: 비디오에 스트림 연결 중...',
                      stream,
                    )
                    video.srcObject = stream
                    video.play().catch((error) => {
                      console.error('PhotoModeModal: 비디오 재생 오류:', error)
                    })
                  }
                }}
                autoPlay
                muted
                playsInline
                onLoadedMetadata={() => {
                  console.log('PhotoModeModal: 비디오 메타데이터 로드됨')
                }}
                onCanPlay={() => {
                  console.log('PhotoModeModal: 비디오 재생 준비됨')
                }}
                onPlay={() => {
                  console.log('PhotoModeModal: 비디오 재생 시작됨')
                }}
                onError={(e) => {
                  console.error('PhotoModeModal: 비디오 에러:', e)
                }}
              />
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#666',
                }}
              >
                <div style={{ fontSize: '16px', marginBottom: '8px' }}>📹</div>
                <div style={{ fontSize: '12px', textAlign: 'center' }}>
                  CAM 버튼을 눌러
                  <br />
                  카메라를 켜주세요
                </div>
              </div>
            )}

            <div
              style={{
                position: 'absolute',
                bottom: '8px',
                right: '8px',
                backgroundColor: 'rgba(0,0,0,0.6)',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
              }}
            >
              Fan CAM {camOn && stream && '● LIVE'}
            </div>
          </div>
        </div>

        {/* 하단 컨트롤 영역 */}
        <div
          style={{
            width: '600px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {/* 중앙 촬영 버튼 */}
          <button
            onClick={handleTakePhoto}
            style={{
              backgroundColor: 'transparent',
              color: 'white',
              border: '2px solid #ddd',
              padding: '15px 30px',
              borderRadius: '50px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              if (currentPhotoIndex <= 5) {
                e.currentTarget.style.transform = 'scale(1.05)'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            {currentPhotoIndex <= 5 ? (
              <img
                src={cameraIcon}
                alt="촬영"
                style={{
                  width: '60px',
                  height: '60px',
                  display: 'block',
                }}
              />
            ) : (
              <span
                style={{
                  color: 'white',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  backgroundColor: '#666',
                  padding: '15px 30px',
                  borderRadius: '50px',
                  display: 'inline-block',
                }}
              >
                완료
              </span>
            )}
          </button>

          {/* 우하단 장수 표시 */}
          <div
            style={{
              position: 'absolute',
              right: '0',
              bottom: '0',
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#333',
            }}
          >
            {currentPhotoIndex} / 5
          </div>
        </div>

        {/* 닫기 버튼 */}
        <button
          onClick={handleCloseModal}
          style={{
            position: 'absolute',
            top: '15px',
            right: '20px',
            fontSize: '20px',
            color: '#666',
            cursor: 'pointer',
            border: 'none',
            background: 'none',
            padding: '5px',
            borderRadius: '50%',
            width: '30px',
            height: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f0f0f0'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
          }}
        >
          ✕
        </button>
      </div>
    </div>
  )
}

export default PhotoModeModal

// import React from 'react'
// import { useWaitingRoomStore } from '../../../store/useWaitingRoomStore'
// import { useVideoRoomStore } from '../../../store/useVideoRoomStore'
// import juyeonImage from '../../../assets/juyeon.jpg'

// const PhotoModeModal: React.FC = () => {
//   const {
//     camOn,
//     stream,
//     currentPhotoIndex,
//     setCurrentPhotoIndex,
//     resetPhotoMode,
//   } = useWaitingRoomStore()

//   const handleTakePhoto = () => {
//     if (currentPhotoIndex < 5) {
//       setCurrentPhotoIndex(currentPhotoIndex + 1)
//     } else {
//       // 5번 촬영 완료 시 모달 닫기
//       resetPhotoMode()
//     }
//   }

//   const handleCloseModal = () => {
//     resetPhotoMode()
//   }

//   const handleBackdropClick = (e: React.MouseEvent) => {
//     // 바깥 영역 클릭 시 모달 닫기
//     if (e.target === e.currentTarget) {
//       handleCloseModal()
//     }
//   }

//   const handleModalClick = (e: React.MouseEvent) => {
//     // 모달 내부 클릭 시 이벤트 전파 중단
//     e.stopPropagation()
//   }

//   return (
//     <div
//       style={{
//         position: 'fixed',
//         top: 0,
//         left: 0,
//         width: '100vw',
//         height: '100vh',
//         backgroundColor: 'rgba(0, 0, 0, 0.8)',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         zIndex: 1000,
//       }}
//       onClick={handleBackdropClick}
//     >
//       <div
//         style={{
//           backgroundColor: 'white',
//           padding: '40px',
//           borderRadius: '8px',
//           boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
//           textAlign: 'center',
//           minWidth: '700px',
//           minHeight: '600px',
//           display: 'flex',
//           flexDirection: 'column',
//           alignItems: 'center',
//           justifyContent: 'center',
//           gap: '20px',
//           position: 'relative',
//         }}
//         onClick={handleModalClick}
//       >
//         {/* 2컷 사진 프레임 (5번 촬영 가능) */}
//         <div
//           style={{
//             display: 'flex',
//             gap: '4px',
//             width: '600px',
//             height: '400px',
//             border: '3px solid #333',
//             padding: '8px',
//             backgroundColor: '#f5f5f5',
//           }}
//         >
//           {/* 첫 번째 컷 - Artist CAM */}
//           <div
//             style={{
//               flex: 1,
//               backgroundColor: '#d4edda',
//               border: '1px solid #999',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               fontSize: '18px',
//               color: '#333',
//               fontWeight: 'bold',
//               position: 'relative',
//               overflow: 'hidden',
//             }}
//           >
//             {/* 기본 아티스트 이미지 */}
//             <img
//               src={juyeonImage}
//               alt="Artist Juyeon"
//               onError={(e) => {
//                 e.currentTarget.style.display = 'none'
//               }}
//               style={{
//                 width: '100%',
//                 height: '100%',
//                 objectFit: 'cover',
//                 opacity: 0.8,
//               }}
//             />
//             <div
//               style={{
//                 position: 'absolute',
//                 bottom: '8px',
//                 left: '8px',
//                 backgroundColor: 'rgba(0,0,0,0.6)',
//                 color: 'white',
//                 padding: '4px 8px',
//                 borderRadius: '4px',
//                 fontSize: '12px',
//               }}
//             >
//               Artist CAM
//             </div>
//           </div>

//           {/* 두 번째 컷 - Fan CAM */}
//           <div
//             style={{
//               flex: 1,
//               backgroundColor: camOn && stream ? '#000' : '#cce5ff',
//               border: '1px solid #999',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               fontSize: '18px',
//               color: '#333',
//               fontWeight: 'bold',
//               position: 'relative',
//               overflow: 'hidden',
//             }}
//           >
//             {camOn && stream ? (
//               <video
//                 style={{
//                   width: '100%',
//                   height: '100%',
//                   objectFit: 'cover',
//                 }}
//                 ref={(video) => {
//                   if (video && stream) {
//                     video.srcObject = stream
//                     video.play().catch(console.error)
//                   }
//                 }}
//                 autoPlay
//                 muted
//                 playsInline
//               />
//             ) : (
//               <div
//                 style={{
//                   display: 'flex',
//                   flexDirection: 'column',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   color: '#666',
//                 }}
//               >
//                 <div style={{ fontSize: '16px', marginBottom: '8px' }}>📹</div>
//                 <div style={{ fontSize: '12px', textAlign: 'center' }}>
//                   CAM 버튼을 눌러
//                   <br />
//                   카메라를 켜주세요
//                 </div>
//               </div>
//             )}

//             <div
//               style={{
//                 position: 'absolute',
//                 bottom: '8px',
//                 right: '8px',
//                 backgroundColor: 'rgba(0,0,0,0.6)',
//                 color: 'white',
//                 padding: '4px 8px',
//                 borderRadius: '4px',
//                 fontSize: '12px',
//               }}
//             >
//               Fan CAM {camOn && stream && '● LIVE'}
//             </div>
//           </div>
//         </div>

//         {/* 하단 컨트롤 영역 */}
//         <div
//           style={{
//             width: '600px',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             position: 'relative',
//           }}
//         >
//           {/* 중앙 촬영 버튼 */}
//           <button
//             onClick={handleTakePhoto}
//             style={{
//               backgroundColor: currentPhotoIndex <= 5 ? '#4CAF50' : '#666',
//               color: 'white',
//               border: 'none',
//               padding: '15px 30px',
//               borderRadius: '50px',
//               fontSize: '18px',
//               fontWeight: 'bold',
//               cursor: 'pointer',
//               boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
//               transition: 'all 0.2s ease',
//             }}
//             onMouseEnter={(e) => {
//               if (currentPhotoIndex <= 5) {
//                 e.currentTarget.style.transform = 'scale(1.05)'
//               }
//             }}
//             onMouseLeave={(e) => {
//               e.currentTarget.style.transform = 'scale(1)'
//             }}
//           >
//             {currentPhotoIndex <= 5 ? '촬영' : '완료'}
//           </button>

//           {/* 우하단 장수 표시 */}
//           <div
//             style={{
//               position: 'absolute',
//               right: '0',
//               bottom: '0',
//               fontSize: '24px',
//               fontWeight: 'bold',
//               color: '#333',
//             }}
//           >
//             {currentPhotoIndex} / 5
//           </div>
//         </div>

//         {/* 닫기 버튼 */}
//         <button
//           onClick={handleCloseModal}
//           style={{
//             position: 'absolute',
//             top: '15px',
//             right: '20px',
//             fontSize: '20px',
//             color: '#666',
//             cursor: 'pointer',
//             border: 'none',
//             background: 'none',
//             padding: '5px',
//             borderRadius: '50%',
//             width: '30px',
//             height: '30px',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//           }}
//           onMouseEnter={(e) => {
//             e.currentTarget.style.backgroundColor = '#f0f0f0'
//           }}
//           onMouseLeave={(e) => {
//             e.currentTarget.style.backgroundColor = 'transparent'
//           }}
//         >
//           ✕
//         </button>
//       </div>
//     </div>
//   )
// }

// // ---

// export default PhotoModeModal

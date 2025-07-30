import React from 'react';
import Header from '../components/common/Header';
import VideoSection from '../components/video/VideoSection';
import Sidebar from '../components/sidebar/Sidebar';
import ControlBar from '../components/common/ControlBar';
import PhotoModeModal from '../components/modals/PhotoModeModal';
import { useWaitingRoomStore } from '../store/useWaitingRoomStore';

const WaitingRoomPage: React.FC = () => {
  const { sidebarOpen, photoModeOpen } = useWaitingRoomStore();

  return (
    <div style={{ 
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw', 
      height: '100vh', 
      backgroundColor: '#f5f5f5',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      overflow: 'hidden'
    }}>
      <Header />
      
      {/* 메인 컨텐츠 영역 - 수평 배치 */}
      <div style={{ 
        display: 'flex', 
        flex: 1,
        minHeight: 0,
        gap: '10px',
        padding: '10px'
      }}>
        <VideoSection />
        {sidebarOpen && <Sidebar />}
      </div>
      
      <ControlBar />
      {photoModeOpen && <PhotoModeModal />}
    </div>
  );
};

export default WaitingRoomPage;

// ================================================
// 대기실 페이지
// ================================================

// import React, { useState, useEffect } from 'react';
// import logoImage from '../assets/muse-eum-black.png';


// const WaitingRoomPage: React.FC = () => {
//   const [currentTime, setCurrentTime] = useState('00:30');
//   const [micOn, setMicOn] = useState(false);
//   const [camOn, setCamOn] = useState(false);
//   const [translationOn, setTranslationOn] = useState(true);
//   const [sidebarOpen, setSidebarOpen] = useState(true);
//   const [chatMessage, setChatMessage] = useState('');
//   const [stream, setStream] = useState<MediaStream | null>(null);
//   const [photoModeOpen, setPhotoModeOpen] = useState(false);
//   const [currentPhotoIndex, setCurrentPhotoIndex] = useState(1);
//   const videoRef = React.useRef<HTMLVideoElement>(null);

//   // 카메라 켜기/끄기 함수
//   const toggleCamera = async () => {
//     if (camOn && stream) {
//       // 카메라 끄기
//       stream.getTracks().forEach(track => track.stop());
//       setStream(null);
//       setCamOn(false);
//       if (videoRef.current) {
//         videoRef.current.srcObject = null;
//       }
//     } else {
//       // 카메라 켜기
//       try {
//         const mediaStream = await navigator.mediaDevices.getUserMedia({ 
//           video: { 
//             width: { ideal: 640 },
//             height: { ideal: 480 }
//           }, 
//           audio: false 
//         });
//         setStream(mediaStream);
//         setCamOn(true);
        
//         // 비디오 요소에 스트림 연결 (약간의 지연 후)
//         setTimeout(() => {
//           if (videoRef.current && mediaStream) {
//             videoRef.current.srcObject = mediaStream;
//             videoRef.current.play().catch(console.error);
//           }
//         }, 100);
//       } catch (error) {
//         console.error('카메라 접근 오류:', error);
//         alert('카메라에 접근할 수 없습니다. 브라우저 설정을 확인해주세요.');
//         setCamOn(false);
//       }
//     }
//   };

//   // 타이머 시뮬레이션
//   useEffect(() => {
//     let seconds = 30;
//     const timer = setInterval(() => {
//       const mins = Math.floor(seconds / 60);
//       const secs = seconds % 60;
//       setCurrentTime(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
//       seconds++;
//     }, 1000);

//     return () => clearInterval(timer);
//   }, []);

//   return (
//     <div style={{ 
//       position: 'fixed',
//       top: 0,
//       left: 0,
//       width: '100vw', 
//       height: '100vh', 
//       backgroundColor: '#f5f5f5',
//       display: 'flex',
//       flexDirection: 'column',
//       fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
//       overflow: 'hidden'
//     }}>
//       {/* 상단 헤더 */}
//       <div style={{
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '10px 20px',
//         backgroundColor: 'white',
//         borderBottom: '2px solid #ddd',
//         height: '75px',
//         flexShrink: 0
//       }}>
//         {/* 로고 */}
//         <div style={{
//           border: '2px solid #fff',
//           padding: '6px 12px',
//           flexShrink: 0
//         }}>
//           <img 
//              src={logoImage} 
//              alt="MUSE:EUM" 
//              style={{ 
//                height: '35px', 
//                width: 'auto', 
//                margin: 0,
//                objectFit: 'contain'
//              }} 
//            />
//         </div>

//         {/* 중앙 정보 */}
//         <div style={{ textAlign: 'center', flexShrink: 0 }}>
//           <div style={{
//             // border: '1px solid #666',
//             padding: '3px 10px',
//             marginBottom: '3px',
//             // backgroundColor: '#e9e9e9',
//             fontSize: '11px',
//             whiteSpace: 'nowrap'
//           }}>
//             (250726) 운유 (ONEW) 2ND ALBUM [PERCENT] 발매기념 팬싸인회
//           </div>
//           <div style={{
//             border: '2px solid #000',
//             padding: '6px 16px',
//             fontSize: '20px',
//             fontWeight: 'bold',
//             backgroundColor: 'white'
//           }}>
//             {currentTime}
//           </div>
//         </div>

//         {/* 입장 정보 */}
//         <div style={{ textAlign: 'right', flexShrink: 0 }}>
//           <div style={{
//             border: '1px solid #666',
//             padding: '4px 10px',
//             backgroundColor: '#e9e9e9',
//             marginBottom: '3px',
//             fontSize: '12px',
//             whiteSpace: 'nowrap'
//           }}>
//             입장번호 / 전체인원
//           </div>
//           <div style={{
//             border: '1px solid #666',
//             padding: '4px 10px',
//             backgroundColor: '#e9e9e9',
//             marginBottom: '3px',
//             fontSize: '12px',
//             whiteSpace: 'nowrap'
//           }}>
//           {/* <div style={{ fontSize: '14px', fontWeight: 'bold' }}> */}
//             남은 대기인원 &nbsp;&nbsp; N
//           </div>
//         </div>
//       </div>

//       {/* 메인 컨텐츠 영역 */}
//       <div style={{ 
//         display: 'flex', 
//         flex: 1,
//         minHeight: 0,
//         gap: '10px',
//         padding: '10px'
//       }}>
        
//         {/* 좌측 비디오 영역 */}
//         <div style={{ 
//           flex: 1,
//           display: 'flex',
//           flexDirection: 'column',
//           gap: '8px',
//           minWidth: 0
//         }}>
          
//           {/* CAM 영역 (전체 확장) */}
//           <div style={{
//             display: 'flex',
//             gap: '2px',
//             flex: 1,
//             minHeight: '300px'
//           }}>
//             {/* Artist CAM */}
//             <div style={{
//               flex: 1,
//               border: '2px solid #999',
//               backgroundColor: '#f0f0f0',
//               position: 'relative',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               overflow: 'hidden'
//             }}>
//               {/* 기본 아티스트 이미지 */}
//               <img
//                 src="./src/assets/juyeon.jpg"
//                 alt="Artist Juyeon"
//                 onError={(e) => {
//                   e.currentTarget.style.display = 'none';
//                   e.currentTarget.nextElementSibling.style.display = 'flex';
//                 }}
//                 style={{
//                   width: '100%',
//                   height: '100%',
//                   objectFit: 'cover'
//                 }}
//               />
//               {/* 이미지 로드 실패 시 폴백 */}
//               <div style={{
//                 display: 'none',
//                 width: '100%',
//                 height: '100%',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 fontSize: '18px',
//                 color: '#666',
//                 backgroundColor: '#f0f0f0'
//               }}>
//                 Artist CAM
//               </div>
//             </div>

//             {/* Fan CAM */}
//             <div style={{
//               flex: 1,
//               border: '2px solid #999',
//               backgroundColor: camOn ? '#000' : '#f0f0f0',
//               position: 'relative',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               overflow: 'hidden'
//             }}>
//               {camOn ? (
//                 <video
//                   ref={videoRef}
//                   autoPlay
//                   muted
//                   playsInline
//                   onLoadedMetadata={() => {
//                     console.log('비디오 메타데이터 로드됨');
//                   }}
//                   onError={(e) => {
//                     console.error('비디오 에러:', e);
//                   }}
//                   style={{
//                     width: '100%',
//                     height: '100%',
//                     objectFit: 'cover',
//                     backgroundColor: '#000'
//                   }}
//                 />
//               ) : (
//                 <span style={{ fontSize: '18px', color: '#666' }}>Fan CAM</span>
//               )}
              
//               {/* 카메라 상태 표시 */}
//               {camOn && (
//                 <div style={{
//                   position: 'absolute',
//                   top: '8px',
//                   right: '8px',
//                   backgroundColor: 'rgba(76, 175, 80, 0.8)',
//                   color: 'white',
//                   padding: '4px 8px',
//                   borderRadius: '12px',
//                   fontSize: '10px',
//                   fontWeight: 'bold'
//                 }}>
//                   LIVE
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* 실시간 번역 자막 */}
//           <div style={{
//             backgroundColor: '#666',
//             color: 'white',
//             padding: '8px',
//             textAlign: 'center',
//             fontSize: '14px',
//             fontWeight: 'bold',
//             height: '40px',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             flexShrink: 0
//           }}>
//             실시간 번역 자막
//           </div>
//         </div>

//         {/* 우측 사이드바 */}
//         {sidebarOpen && (
//           <div style={{
//             width: '300px',
//             minWidth: '300px',
//             display: 'flex',
//             flexDirection: 'column',
//             gap: '8px'
//           }}>
            
//             {/* 대본 섹션 */}
//             <div style={{
//               border: '2px solid #999',
//               backgroundColor: 'white',
//               height: '50%',
//               display: 'flex',
//               flexDirection: 'column'
//             }}>
//               <div style={{
//                 backgroundColor: '#e9e9e9',
//                 padding: '8px 12px',
//                 borderBottom: '1px solid #999',
//                 fontWeight: 'bold',
//                 fontSize: '16px',
//                 textAlign: 'center'
//               }}>
//                 대본
//               </div>
//               <div style={{
//                 flex: 1,
//                 padding: '12px',
//                 overflowY: 'auto',
//                 fontSize: '14px',
//                 lineHeight: '1.5'
//               }}>
//                 <div style={{ marginBottom: '16px' }}>
//                   <div style={{ 
//                     fontWeight: 'bold', 
//                     color: '#333', 
//                     marginBottom: '8px',
//                     borderBottom: '1px solid #ddd',
//                     paddingBottom: '4px'
//                   }}>
//                     주연
//                   </div>
//                   <div style={{ color: '#666' }}>
//                     주연 대본 상세 내용이 여기에 표시됩니다. 
//                     스크롤하여 더 많은 내용을 볼 수 있습니다.
//                     <br /><br />
//                     아티스트와의 대화에서 사용할 수 있는 
//                     대본과 가이드라인이 포함되어 있습니다.
//                   </div>
//                 </div>
                
//                 <div>
//                   <div style={{ 
//                     fontWeight: 'bold', 
//                     color: '#333', 
//                     marginBottom: '8px',
//                     borderBottom: '1px solid #ddd',
//                     paddingBottom: '4px'
//                   }}>
//                     현재
//                   </div>
//                   <div style={{ color: '#666' }}>
//                     현재 상황에 대한 정보와 진행 상황이 
//                     여기에 표시됩니다.
//                     <br /><br />
//                     실시간으로 업데이트되는 내용을 
//                     확인할 수 있습니다.
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* 채팅 섹션 */}
//             <div style={{
//               border: '2px solid #999',
//               backgroundColor: 'white',
//               height: '50%',
//               display: 'flex',
//               flexDirection: 'column'
//             }}>
//               <div style={{
//                 backgroundColor: '#e9e9e9',
//                 padding: '8px 12px',
//                 borderBottom: '1px solid #999',
//                 fontWeight: 'bold',
//                 fontSize: '16px',
//                 textAlign: 'center'
//               }}>
//                 채팅
//               </div>
              
//               {/* 채팅 메시지 영역 */}
//               <div style={{
//                 flex: 1,
//                 padding: '12px',
//                 overflowY: 'auto',
//                 backgroundColor: '#fafafa'
//               }}>
//                 <div style={{
//                   backgroundColor: '#e3f2fd',
//                   padding: '8px 12px',
//                   borderRadius: '16px',
//                   marginBottom: '8px',
//                   fontSize: '14px',
//                   maxWidth: '80%',
//                   alignSelf: 'flex-start'
//                 }}>
//                   💬 말풍선 메시지입니다
//                 </div>
//                 <div style={{
//                   backgroundColor: '#f3e5f5',
//                   padding: '8px 12px',
//                   borderRadius: '16px',
//                   marginBottom: '8px',
//                   fontSize: '14px',
//                   maxWidth: '80%',
//                   marginLeft: 'auto'
//                 }}>
//                   안녕하세요!
//                 </div>
//               </div>
              
//               {/* 채팅 입력 영역 */}
//               <div style={{
//                 padding: '12px',
//                 borderTop: '1px solid #ddd',
//                 display: 'flex',
//                 gap: '6px'
//               }}>
//                 {/* 텍스트 입력창 */}
//                 <input
//                   type="text"
//                   value={chatMessage}
//                   onChange={(e) => setChatMessage(e.target.value)}
//                   placeholder="메시지를 입력하세요..."
//                   style={{
//                     flex: 1,
//                     padding: '8px 12px',
//                     border: '1px solid #ddd',
//                     borderRadius: '20px',
//                     fontSize: '12px',
//                     outline: 'none'
//                   }}
//                 />
//                 <button style={{
//                   backgroundColor: '#666',
//                   color: 'white',
//                   padding: '8px 12px',
//                   border: 'none',
//                   borderRadius: '20px',
//                   fontSize: '12px',
//                   cursor: 'pointer',
//                   minWidth: '50px'
//                 }}>
//                   전송
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* 최하단 컨트롤 바 */}
//       <div style={{
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         padding: '10px 20px',
//         backgroundColor: '#e9e9e9',
//         borderTop: '2px solid #ddd',
//         height: '75px',
//         flexShrink: 0
//       }}>
        
//         {/* 좌측 컨트롤 */}
//         <div style={{ display: 'flex', gap: '10px' }}>
//           <button 
//             onClick={() => setMicOn(!micOn)}
//             style={{
//               border: '2px solid #000',
//               padding: '6px 12px',
//               backgroundColor: micOn ? '#4CAF50' : 'white',
//               color: micOn ? 'white' : 'black',
//               cursor: 'pointer',
//               fontSize: '12px',
//               fontWeight: 'bold',
//               minWidth: '60px'
//             }}
//           >
//             MIC<br />{micOn ? 'On' : 'Off'}
//           </button>
          
//           <button 
//             onClick={toggleCamera}
//             style={{
//               border: '2px solid #000',
//               padding: '6px 12px',
//               backgroundColor: camOn ? '#4CAF50' : 'white',
//               color: camOn ? 'white' : 'black',
//               cursor: 'pointer',
//               fontSize: '12px',
//               fontWeight: 'bold',
//               minWidth: '60px'
//             }}
//           >
//             CAM<br />{camOn ? 'On' : 'Off'}
//           </button>
//         </div>

//         {/* 중앙 번역 컨트롤 */}
//         <div style={{ display: 'flex', gap: '10px' }}>
//           <button 
//             onClick={() => setTranslationOn(!translationOn)}
//             style={{
//               border: '1px solid #666',
//               padding: '8px 12px',
//               backgroundColor: translationOn ? '#2196F3' : 'white',
//               color: translationOn ? 'white' : 'black',
//               cursor: 'pointer',
//               fontSize: '11px',
//               textAlign: 'center',
//               minWidth: '70px'
//             }}
//           >
//             실시간<br />번역 자막<br />{translationOn ? 'On' : 'Off'}
//           </button>
          
//           <button 
//             onClick={() => setPhotoModeOpen(true)}
//             style={{
//               border: '1px solid #666',
//               padding: '8px 12px',
//               backgroundColor: 'white',
//               cursor: 'pointer',
//               fontSize: '11px',
//               textAlign: 'center',
//               minWidth: '70px'
//             }}
//           >
//             실시간<br />인생네컷<br />촬영 모드
//           </button>
//         </div>

//         {/* 우측 서비스 */}
//         <div style={{ display: 'flex', gap: '10px' }}>
//           <button style={{
//             border: '1px solid #666',
//             padding: '8px 12px',
//             backgroundColor: 'white',
//             cursor: 'pointer',
//             fontSize: '11px',
//             textAlign: 'center',
//             minWidth: '60px'
//           }}>
//             서비스<br />설명
//           </button>
          
//           <button 
//             onClick={() => setSidebarOpen(!sidebarOpen)}
//             style={{
//               border: '1px solid #666',
//               padding: '8px 12px',
//               backgroundColor: sidebarOpen ? '#ff9800' : '#4CAF50',
//               color: 'white',
//               cursor: 'pointer',
//               fontSize: '11px',
//               textAlign: 'center',
//               minWidth: '60px',
//               fontWeight: 'bold'
//             }}
//           >
//             Sidebar<br />{sidebarOpen ? '닫기' : '열기'}
//           </button>
//         </div>
//       </div>

//       {/* 인생네컷 촬영 모드 모달 */}
//       {photoModeOpen && (
//         <div 
//           style={{
//             position: 'fixed',
//             top: 0,
//             left: 0,
//             width: '100vw',
//             height: '100vh',
//             backgroundColor: 'rgba(0, 0, 0, 0.8)',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             zIndex: 1000
//           }}
//           onClick={(e) => {
//             // 바깥 영역 클릭 시 모달 닫기
//             if (e.target === e.currentTarget) {
//               setPhotoModeOpen(false);
//               setCurrentPhotoIndex(1);
//             }
//           }}
//         >
//           <div 
//             style={{
//               backgroundColor: 'white',
//               padding: '40px',
//               borderRadius: '8px',
//               boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
//               textAlign: 'center',
//               minWidth: '700px',
//               minHeight: '600px',
//               display: 'flex',
//               flexDirection: 'column',
//               alignItems: 'center',
//               justifyContent: 'center',
//               gap: '20px',
//               position: 'relative'
//             }}
//             onClick={(e) => {
//               // 모달 내부 클릭 시 이벤트 전파 중단
//               e.stopPropagation();
//             }}
//           >
//             {/* 2컷 사진 프레임 (5번 촬영 가능) */}
//             <div style={{
//               display: 'flex',
//               gap: '4px',
//               width: '600px',
//               height: '400px',
//               border: '3px solid #333',
//               padding: '8px',
//               backgroundColor: '#f5f5f5'
//             }}>
//               {/* 첫 번째 컷 - Artist CAM */}
//               <div style={{
//                 flex: 1,
//                 backgroundColor: '#d4edda',
//                 border: '1px solid #999',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 fontSize: '18px',
//                 color: '#333',
//                 fontWeight: 'bold',
//                 position: 'relative',
//                 overflow: 'hidden'
//               }}>
//                 {/* 기본 아티스트 이미지 */}
//                 <img
//                   src="./src/assets/juyeon.jpg"
//                   alt="Artist Juyeon"
//                   onError={(e) => {
//                     e.currentTarget.style.display = 'none';
//                   }}
//                   style={{
//                     width: '100%',
//                     height: '100%',
//                     objectFit: 'cover',
//                     opacity: 0.8
//                   }}
//                 />
//                 <div style={{
//                   position: 'absolute',
//                   bottom: '8px',
//                   left: '8px',
//                   backgroundColor: 'rgba(0,0,0,0.6)',
//                   color: 'white',
//                   padding: '4px 8px',
//                   borderRadius: '4px',
//                   fontSize: '12px'
//                 }}>
//                   Artist CAM
//                 </div>
//               </div>

//               {/* 두 번째 컷 - Fan CAM */}
//               <div style={{
//                 flex: 1,
//                 backgroundColor: camOn && stream ? '#000' : '#cce5ff',
//                 border: '1px solid #999',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 fontSize: '18px',
//                 color: '#333',
//                 fontWeight: 'bold',
//                 position: 'relative',
//                 overflow: 'hidden'
//               }}>
//                 {camOn && stream ? (
//                   <video
//                     style={{
//                       width: '100%',
//                       height: '100%',
//                       objectFit: 'cover'
//                     }}
//                     ref={(video) => {
//                       if (video && stream) {
//                         video.srcObject = stream;
//                         video.play().catch(console.error);
//                       }
//                     }}
//                     autoPlay
//                     muted
//                     playsInline
//                   />
//                 ) : (
//                   <div style={{
//                     display: 'flex',
//                     flexDirection: 'column',
//                     alignItems: 'center',
//                     justifyContent: 'center',
//                     color: '#666'
//                   }}>
//                     <div style={{ fontSize: '16px', marginBottom: '8px' }}>📹</div>
//                     <div style={{ fontSize: '12px', textAlign: 'center' }}>
//                       CAM 버튼을 눌러<br />카메라를 켜주세요
//                     </div>
//                   </div>
//                 )}
                
//                 <div style={{
//                   position: 'absolute',
//                   bottom: '8px',
//                   right: '8px',
//                   backgroundColor: 'rgba(0,0,0,0.6)',
//                   color: 'white',
//                   padding: '4px 8px',
//                   borderRadius: '4px',
//                   fontSize: '12px'
//                 }}>
//                   Fan CAM {camOn && stream && '● LIVE'}
//                 </div>
//               </div>
//             </div>

//             {/* 하단 컨트롤 영역 */}
//             <div style={{
//               width: '600px',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               position: 'relative'
//             }}>
//               {/* 중앙 촬영 버튼 */}
//               <button
//                 onClick={() => {
//                   if (currentPhotoIndex < 5) {
//                     setCurrentPhotoIndex(prev => prev + 1);
//                   } else {
//                     // 5번 촬영 완료 시 모달 닫기
//                     setPhotoModeOpen(false);
//                     setCurrentPhotoIndex(1);
//                   }
//                 }}
//                 style={{
//                   backgroundColor: currentPhotoIndex <= 5 ? '#4CAF50' : '#666',
//                   color: 'white',
//                   border: 'none',
//                   padding: '15px 30px',
//                   borderRadius: '50px',
//                   fontSize: '18px',
//                   fontWeight: 'bold',
//                   cursor: 'pointer',
//                   boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
//                 }}
//               >
//                 {currentPhotoIndex <= 5 ? '촬영' : '완료'}
//               </button>

//               {/* 우하단 장수 표시 */}
//               <div style={{
//                 position: 'absolute',
//                 right: '0',
//                 bottom: '0',
//                 fontSize: '24px',
//                 fontWeight: 'bold',
//                 color: '#333'
//               }}>
//                 {currentPhotoIndex} / 5
//               </div>
//             </div>

//             {/* ESC 키로 닫기 안내 */}
//             <div style={{
//               position: 'absolute',
//               top: '15px',
//               right: '20px',
//               fontSize: '12px',
//               color: '#666',
//               cursor: 'pointer'
//             }}
//             onClick={() => {
//               setPhotoModeOpen(false);
//               setCurrentPhotoIndex(1);
//             }}>
//               ✕
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default WaitingRoomPage;
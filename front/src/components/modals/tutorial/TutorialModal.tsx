import React, { useEffect, useState, useRef, useCallback } from 'react'
import type { TutorialModalProps } from '../../../types/tutorial.types'

interface Position {
  top: number
  left: number
  arrowDirection: 'top' | 'bottom' | 'left' | 'right'
}

const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  currentStep,
  contents,
  onPrevious,
  onNext,
  onClose,
}) => {
  const [position, setPosition] = useState<Position>({
    top: 0,
    left: 0,
    arrowDirection: 'top',
  })
  const tutorialRef = useRef<HTMLDivElement>(null)

  // 각 단계별 타겟 요소 선택자 정의
  const getTargetSelector = (step: number): string => {
    switch (step) {
      case 1:
        return '[data-tutorial="translation-toggle"]' // 실시간 번역 자막 버튼
      case 2:
        return '[data-tutorial="photo-mode"]' // 실시간 기념사진 촬영 모드 버튼
      case 3:
        return '[data-tutorial="script-section"]' // 대본 섹션 (ScriptSection)
      case 4:
        return '[data-tutorial="chat-section"]' // 채팅 섹션 (ChatSection)
      case 5:
        return '[data-tutorial="timer"]' // 타이머
      default:
        return ''
    }
  }

  // 위치 계산 함수
  const calculatePosition = (
    targetElement: Element,
    tutorialElement: HTMLDivElement,
  ): Position => {
    const targetRect = targetElement.getBoundingClientRect()
    const tutorialRect = tutorialElement.getBoundingClientRect()
    const windowWidth = window.innerWidth
    const windowHeight = window.innerHeight

    const tutorialWidth = 350
    const tutorialHeight = tutorialRect.height || 200
    const offset = 15 // 타겟 요소와의 거리

    // 기본적으로 하단에 표시 시도
    let top = targetRect.bottom + offset
    let left = targetRect.left + targetRect.width / 2 - tutorialWidth / 2
    let arrowDirection: 'top' | 'bottom' | 'left' | 'right' = 'top'

    // 하단에 공간이 부족하면 상단에 표시
    if (top + tutorialHeight > windowHeight - 20) {
      top = targetRect.top - tutorialHeight - offset
      arrowDirection = 'bottom'
    }

    // 좌우 경계 체크 및 조정
    if (left < 20) {
      left = 20
    } else if (left + tutorialWidth > windowWidth - 20) {
      left = windowWidth - tutorialWidth - 20
    }

    // 상하 모두 공간이 부족한 경우 좌우 배치
    if (top < 20 || top + tutorialHeight > windowHeight - 20) {
      top = targetRect.top + targetRect.height / 2 - tutorialHeight / 2

      // 우측에 배치 시도
      if (targetRect.right + tutorialWidth + offset < windowWidth - 20) {
        left = targetRect.right + offset
        arrowDirection = 'left'
      } else {
        // 좌측에 배치
        left = targetRect.left - tutorialWidth - offset
        arrowDirection = 'right'
      }
    }

    return { top, left, arrowDirection }
  }

  // 위치 업데이트
  const updatePosition = useCallback(() => {
    const targetSelector = getTargetSelector(currentStep)
    const targetElement = document.querySelector(targetSelector)

    if (targetElement && tutorialRef.current) {
      const newPosition = calculatePosition(targetElement, tutorialRef.current)
      setPosition(newPosition)
    }
  }, [currentStep])

  useEffect(() => {
    if (isOpen) {
      // 약간의 지연 후 위치 계산 (DOM 업데이트 대기)
      const timer = setTimeout(updatePosition, 100)

      // 윈도우 리사이즈 시 위치 재계산
      window.addEventListener('resize', updatePosition)

      return () => {
        clearTimeout(timer)
        window.removeEventListener('resize', updatePosition)
      }
    }
  }, [isOpen, currentStep, updatePosition])

  if (!isOpen) {
    return null
  }

  const currentContent = contents[currentStep - 1]

  // 화살표 스타일
  const getArrowStyle = () => {
    const arrowSize = 10
    const arrowStyle: React.CSSProperties = {
      position: 'absolute',
      width: 0,
      height: 0,
      borderStyle: 'solid',
    }

    switch (position.arrowDirection) {
      case 'top':
        return {
          ...arrowStyle,
          top: -arrowSize,
          left: '50%',
          transform: 'translateX(-50%)',
          borderLeft: `${arrowSize}px solid transparent`,
          borderRight: `${arrowSize}px solid transparent`,
          borderBottom: `${arrowSize}px solid #4a5568`,
        }
      case 'bottom':
        return {
          ...arrowStyle,
          bottom: -arrowSize,
          left: '50%',
          transform: 'translateX(-50%)',
          borderLeft: `${arrowSize}px solid transparent`,
          borderRight: `${arrowSize}px solid transparent`,
          borderTop: `${arrowSize}px solid #4a5568`,
        }
      case 'left':
        return {
          ...arrowStyle,
          left: -arrowSize,
          top: '50%',
          transform: 'translateY(-50%)',
          borderTop: `${arrowSize}px solid transparent`,
          borderBottom: `${arrowSize}px solid transparent`,
          borderRight: `${arrowSize}px solid #4a5568`,
        }
      case 'right':
        return {
          ...arrowStyle,
          right: -arrowSize,
          top: '50%',
          transform: 'translateY(-50%)',
          borderTop: `${arrowSize}px solid transparent`,
          borderBottom: `${arrowSize}px solid transparent`,
          borderLeft: `${arrowSize}px solid #4a5568`,
        }
    }
  }

  return (
    <>
      {/* 오버레이 */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          zIndex: 1001,
          cursor: 'pointer',
        }}
        onClick={onClose}
      />

      {/* 스포트라이트 효과 (타겟 요소 하이라이트) */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 1001,
        }}
      >
        {(() => {
          const targetSelector = getTargetSelector(currentStep)
          const targetElement = document.querySelector(targetSelector)

          if (targetElement) {
            const rect = targetElement.getBoundingClientRect()
            return (
              <div
                style={{
                  position: 'absolute',
                  top: rect.top - 5,
                  left: rect.left - 5,
                  width: rect.width + 10,
                  height: rect.height + 10,
                  backgroundColor: 'transparent',
                  border: '2px solid #60a5fa',
                  borderRadius: '8px',
                  boxShadow:
                    '0 0 0 5px rgba(96, 165, 250, 0.3), inset 0 0 0 2000px rgba(0, 0, 0, -0.7)',
                  animation: 'pulse 2s infinite',
                }}
              />
            )
          }
          return null
        })()}
      </div>

      {/* 튜토리얼 컨텐츠 */}
      <div
        ref={tutorialRef}
        style={{
          position: 'fixed',
          top: position.top,
          left: position.left,
          backgroundColor: '#4a5568',
          borderRadius: '12px',
          zIndex: 1002,
          width: '350px',
          maxWidth: '90vw',
          padding: '25px',
          color: 'white',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
          transform: 'scale(1)',
          animation: 'tutorialFadeIn 0.3s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 화살표 */}
        <div style={getArrowStyle()} />

        {/* 튜토리얼 제목 */}
        <h3
          style={{
            margin: '0 0 15px 0',
            fontSize: '16px',
            fontWeight: '600',
            color: 'white',
          }}
        >
          {currentContent.title}
        </h3>

        {/* 튜토리얼 내용 */}
        <p
          style={{
            margin: '0 0 20px 0',
            fontSize: '13px',
            lineHeight: '1.5',
            color: '#e2e8f0',
            whiteSpace: 'pre-line',
          }}
        >
          {currentContent.content}
        </p>

        {/* 진행 상태 표시 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '6px',
            marginBottom: '20px',
          }}
        >
          {[1, 2, 3, 4, 5].map((step) => (
            <div
              key={step}
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor:
                  step === currentStep ? 'white' : 'rgba(255, 255, 255, 0.3)',
                transition: 'all 0.2s ease',
              }}
            />
          ))}
        </div>

        {/* 튜토리얼 버튼 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <button
            style={{
              padding: '8px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '6px',
              cursor: currentStep === 1 ? 'not-allowed' : 'pointer',
              fontSize: '13px',
              opacity: currentStep === 1 ? 0.5 : 1,
              transition: 'all 0.2s ease',
            }}
            onClick={onPrevious}
            disabled={currentStep === 1}
            onMouseEnter={(e) => {
              if (currentStep !== 1) {
                e.currentTarget.style.backgroundColor =
                  'rgba(255, 255, 255, 0.2)'
              }
            }}
            onMouseLeave={(e) => {
              if (currentStep !== 1) {
                e.currentTarget.style.backgroundColor =
                  'rgba(255, 255, 255, 0.1)'
              }
            }}
          >
            이전
          </button>
          <button
            style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              color: 'rgba(255, 255, 255, 0.7)',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              textDecoration: 'underline',
              transition: 'all 0.2s ease',
            }}
            onClick={onClose}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'white'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)'
            }}
          >
            건너뛰기
          </button>
          <button
            style={{
              padding: '8px 16px',
              backgroundColor: 'white',
              color: '#4a5568',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '600',
              transition: 'all 0.2s ease',
            }}
            onClick={currentStep === 5 ? onClose : onNext}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f7fafc'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'white'
            }}
          >
            {currentStep === 5 ? '완료' : '다음'}
          </button>
        </div>
      </div>

      <style>
        {`
          @keyframes tutorialFadeIn {
            from {
              opacity: 0;
              transform: scale(0.9);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
          
          @keyframes pulse {
            0%, 100% {
              border-color: #60a5fa;
              box-shadow: 0 0 0 5px rgba(96, 165, 250, 0.3);
            }
            50% {
              border-color: #3b82f6;
              box-shadow: 0 0 0 8px rgba(96, 165, 250, 0.5);
            }
          }
        `}
      </style>
    </>
  )
}

export default TutorialModal

// =====

// import React, { useEffect, useState, useRef, useCallback } from 'react'
// import type { TutorialModalProps } from '../../../types/tutorial.types'

// interface Position {
//   top: number
//   left: number
//   arrowDirection: 'top' | 'bottom' | 'left' | 'right'
// }

// const TutorialModal: React.FC<TutorialModalProps> = ({
//   isOpen,
//   currentStep,
//   contents,
//   onPrevious,
//   onNext,
//   onClose,
// }) => {
//   const [position, setPosition] = useState<Position>({
//     top: 0,
//     left: 0,
//     arrowDirection: 'top',
//   })
//   const tutorialRef = useRef<HTMLDivElement>(null)

//   // 각 단계별 타겟 요소 선택자 정의
//   const getTargetSelector = (step: number): string => {
//     switch (step) {
//       case 1:
//         return '[data-tutorial="translation-toggle"]' // 실시간 번역 버튼
//       case 2:
//         return '[data-tutorial="mode-switch"]' // 모드 전환 버튼
//       case 3:
//         return '[data-tutorial="chat-section"]' // 채팅 섹션
//       case 4:
//         return '[data-tutorial="script-section"]' // 대본 섹션
//       case 5:
//         return '[data-tutorial="progress-bar"]' // 프로그레스 바
//       default:
//         return ''
//     }
//   }

//   // 위치 계산 함수
//   const calculatePosition = (
//     targetElement: Element,
//     tutorialElement: HTMLDivElement,
//   ): Position => {
//     const targetRect = targetElement.getBoundingClientRect()
//     const tutorialRect = tutorialElement.getBoundingClientRect()
//     const windowWidth = window.innerWidth
//     const windowHeight = window.innerHeight

//     const tutorialWidth = 350
//     const tutorialHeight = tutorialRect.height || 200
//     const offset = 15 // 타겟 요소와의 거리

//     // 기본적으로 하단에 표시 시도
//     let top = targetRect.bottom + offset
//     let left = targetRect.left + targetRect.width / 2 - tutorialWidth / 2
//     let arrowDirection: 'top' | 'bottom' | 'left' | 'right' = 'top'

//     // 하단에 공간이 부족하면 상단에 표시
//     if (top + tutorialHeight > windowHeight - 20) {
//       top = targetRect.top - tutorialHeight - offset
//       arrowDirection = 'bottom'
//     }

//     // 좌우 경계 체크 및 조정
//     if (left < 20) {
//       left = 20
//     } else if (left + tutorialWidth > windowWidth - 20) {
//       left = windowWidth - tutorialWidth - 20
//     }

//     // 상하 모두 공간이 부족한 경우 좌우 배치
//     if (top < 20 || top + tutorialHeight > windowHeight - 20) {
//       top = targetRect.top + targetRect.height / 2 - tutorialHeight / 2

//       // 우측에 배치 시도
//       if (targetRect.right + tutorialWidth + offset < windowWidth - 20) {
//         left = targetRect.right + offset
//         arrowDirection = 'left'
//       } else {
//         // 좌측에 배치
//         left = targetRect.left - tutorialWidth - offset
//         arrowDirection = 'right'
//       }
//     }

//     return { top, left, arrowDirection }
//   }

//   // 위치 업데이트
//   const updatePosition = useCallback(() => {
//     const targetSelector = getTargetSelector(currentStep)
//     const targetElement = document.querySelector(targetSelector)

//     if (targetElement && tutorialRef.current) {
//       const newPosition = calculatePosition(targetElement, tutorialRef.current)
//       setPosition(newPosition)
//     }
//   }, [currentStep])

//   useEffect(() => {
//     if (isOpen) {
//       // 약간의 지연 후 위치 계산 (DOM 업데이트 대기)
//       const timer = setTimeout(updatePosition, 100)

//       // 윈도우 리사이즈 시 위치 재계산
//       window.addEventListener('resize', updatePosition)

//       return () => {
//         clearTimeout(timer)
//         window.removeEventListener('resize', updatePosition)
//       }
//     }
//   }, [isOpen, currentStep, updatePosition])

//   if (!isOpen) {
//     return null
//   }

//   const currentContent = contents[currentStep - 1]

//   // 화살표 스타일
//   const getArrowStyle = () => {
//     const arrowSize = 10
//     const arrowStyle: React.CSSProperties = {
//       position: 'absolute',
//       width: 0,
//       height: 0,
//       borderStyle: 'solid',
//     }

//     switch (position.arrowDirection) {
//       case 'top':
//         return {
//           ...arrowStyle,
//           top: -arrowSize,
//           left: '50%',
//           transform: 'translateX(-50%)',
//           borderLeft: `${arrowSize}px solid transparent`,
//           borderRight: `${arrowSize}px solid transparent`,
//           borderBottom: `${arrowSize}px solid #4a5568`,
//         }
//       case 'bottom':
//         return {
//           ...arrowStyle,
//           bottom: -arrowSize,
//           left: '50%',
//           transform: 'translateX(-50%)',
//           borderLeft: `${arrowSize}px solid transparent`,
//           borderRight: `${arrowSize}px solid transparent`,
//           borderTop: `${arrowSize}px solid #4a5568`,
//         }
//       case 'left':
//         return {
//           ...arrowStyle,
//           left: -arrowSize,
//           top: '50%',
//           transform: 'translateY(-50%)',
//           borderTop: `${arrowSize}px solid transparent`,
//           borderBottom: `${arrowSize}px solid transparent`,
//           borderRight: `${arrowSize}px solid #4a5568`,
//         }
//       case 'right':
//         return {
//           ...arrowStyle,
//           right: -arrowSize,
//           top: '50%',
//           transform: 'translateY(-50%)',
//           borderTop: `${arrowSize}px solid transparent`,
//           borderBottom: `${arrowSize}px solid transparent`,
//           borderLeft: `${arrowSize}px solid #4a5568`,
//         }
//     }
//   }

//   return (
//     <>
//       {/* 오버레이 */}
//       <div
//         style={{
//           position: 'fixed',
//           top: 0,
//           left: 0,
//           width: '100%',
//           height: '100%',
//           backgroundColor: 'rgba(0, 0, 0, 0.7)',
//           zIndex: 1001,
//         }}
//       />

//       {/* 스포트라이트 효과 (타겟 요소 하이라이트) */}
//       <div
//         style={{
//           position: 'fixed',
//           top: 0,
//           left: 0,
//           width: '100%',
//           height: '100%',
//           pointerEvents: 'none',
//           zIndex: 1001,
//         }}
//       >
//         {(() => {
//           const targetSelector = getTargetSelector(currentStep)
//           const targetElement = document.querySelector(targetSelector)

//           if (targetElement) {
//             const rect = targetElement.getBoundingClientRect()
//             return (
//               <div
//                 style={{
//                   position: 'absolute',
//                   top: rect.top - 5,
//                   left: rect.left - 5,
//                   width: rect.width + 10,
//                   height: rect.height + 10,
//                   backgroundColor: 'transparent',
//                   border: '2px solid #60a5fa',
//                   borderRadius: '8px',
//                   boxShadow:
//                     '0 0 0 5px rgba(96, 165, 250, 0.3), inset 0 0 0 2000px rgba(0, 0, 0, -0.7)',
//                   animation: 'pulse 2s infinite',
//                 }}
//               />
//             )
//           }
//           return null
//         })()}
//       </div>

//       {/* 튜토리얼 컨텐츠 */}
//       <div
//         ref={tutorialRef}
//         style={{
//           position: 'fixed',
//           top: position.top,
//           left: position.left,
//           backgroundColor: '#4a5568',
//           borderRadius: '12px',
//           zIndex: 1002,
//           width: '350px',
//           maxWidth: '90vw',
//           padding: '25px',
//           color: 'white',
//           boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
//           transform: 'scale(1)',
//           animation: 'tutorialFadeIn 0.3s ease-out',
//         }}
//       >
//         {/* 화살표 */}
//         <div style={getArrowStyle()} />

//         {/* 튜토리얼 제목 */}
//         <h3
//           style={{
//             margin: '0 0 15px 0',
//             fontSize: '16px',
//             fontWeight: '600',
//             color: 'white',
//           }}
//         >
//           {currentContent.title}
//         </h3>

//         {/* 튜토리얼 내용 */}
//         <p
//           style={{
//             margin: '0 0 20px 0',
//             fontSize: '13px',
//             lineHeight: '1.5',
//             color: '#e2e8f0',
//           }}
//         >
//           {currentContent.content}
//         </p>

//         {/* 진행 상태 표시 */}
//         <div
//           style={{
//             display: 'flex',
//             justifyContent: 'center',
//             gap: '6px',
//             marginBottom: '20px',
//           }}
//         >
//           {[1, 2, 3, 4, 5].map((step) => (
//             <div
//               key={step}
//               style={{
//                 width: '6px',
//                 height: '6px',
//                 borderRadius: '50%',
//                 backgroundColor:
//                   step === currentStep ? 'white' : 'rgba(255, 255, 255, 0.3)',
//                 transition: 'all 0.2s ease',
//               }}
//             />
//           ))}
//         </div>

//         {/* 튜토리얼 버튼 */}
//         <div
//           style={{
//             display: 'flex',
//             justifyContent: 'space-between',
//             gap: '10px',
//           }}
//         >
//           <button
//             style={{
//               padding: '8px 16px',
//               backgroundColor: 'rgba(255, 255, 255, 0.1)',
//               color: 'white',
//               border: '1px solid rgba(255, 255, 255, 0.3)',
//               borderRadius: '6px',
//               cursor: currentStep === 1 ? 'not-allowed' : 'pointer',
//               fontSize: '13px',
//               opacity: currentStep === 1 ? 0.5 : 1,
//               transition: 'all 0.2s ease',
//             }}
//             onClick={onPrevious}
//             disabled={currentStep === 1}
//             onMouseEnter={(e) => {
//               if (currentStep !== 1) {
//                 e.currentTarget.style.backgroundColor =
//                   'rgba(255, 255, 255, 0.2)'
//               }
//             }}
//             onMouseLeave={(e) => {
//               if (currentStep !== 1) {
//                 e.currentTarget.style.backgroundColor =
//                   'rgba(255, 255, 255, 0.1)'
//               }
//             }}
//           >
//             이전
//           </button>
//           <button
//             style={{
//               padding: '8px 16px',
//               backgroundColor: 'white',
//               color: '#4a5568',
//               border: 'none',
//               borderRadius: '6px',
//               cursor: 'pointer',
//               fontSize: '13px',
//               fontWeight: '600',
//               transition: 'all 0.2s ease',
//             }}
//             onClick={currentStep === 5 ? onClose : onNext}
//             onMouseEnter={(e) => {
//               e.currentTarget.style.backgroundColor = '#f7fafc'
//             }}
//             onMouseLeave={(e) => {
//               e.currentTarget.style.backgroundColor = 'white'
//             }}
//           >
//             {currentStep === 5 ? '완료' : '다음'}
//           </button>
//         </div>
//       </div>

//       <style>
//         {`
//           @keyframes tutorialFadeIn {
//             from {
//               opacity: 0;
//               transform: scale(0.9);
//             }
//             to {
//               opacity: 1;
//               transform: scale(1);
//             }
//           }

//           @keyframes pulse {
//             0%, 100% {
//               border-color: #60a5fa;
//               box-shadow: 0 0 0 5px rgba(96, 165, 250, 0.3);
//             }
//             50% {
//               border-color: #3b82f6;
//               box-shadow: 0 0 0 8px rgba(96, 165, 250, 0.5);
//             }
//           }
//         `}
//       </style>
//     </>
//   )
// }

// export default TutorialModal

import React from 'react'
import type { TutorialModalProps } from '../../../types/tutorial.types'

const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  currentStep,
  contents,
  onPrevious,
  onNext,
  onClose,
}) => {
  if (!isOpen) {
    return null
  }

  const currentContent = contents[currentStep - 1]

  return (
    <>
      {/* 튜토리얼 오버레이 */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          zIndex: 1001,
        }}
      />

      {/* 튜토리얼 컨텐츠 */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#4a5568',
          borderRadius: '12px',
          zIndex: 1002,
          width: '400px',
          maxWidth: '90vw',
          padding: '30px',
          color: 'white',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
        }}
      >
        {/* 튜토리얼 제목 */}
        <h3
          style={{
            margin: '0 0 20px 0',
            fontSize: '18px',
            fontWeight: '600',
            color: 'white',
          }}
        >
          {currentContent.title}
        </h3>

        {/* 튜토리얼 내용 */}
        <p
          style={{
            margin: '0 0 30px 0',
            fontSize: '14px',
            lineHeight: '1.6',
            color: '#e2e8f0',
          }}
        >
          {currentContent.content}
        </p>

        {/* 진행 상태 표시 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '20px',
          }}
        >
          {[1, 2, 3, 4, 5].map((step) => (
            <div
              key={step}
              style={{
                width: '8px',
                height: '8px',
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
              padding: '10px 20px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '6px',
              cursor: currentStep === 1 ? 'not-allowed' : 'pointer',
              fontSize: '14px',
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
              padding: '10px 20px',
              backgroundColor: 'white',
              color: '#4a5568',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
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
    </>
  )
}

export default TutorialModal

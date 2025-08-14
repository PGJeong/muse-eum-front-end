import React, { useState } from 'react'

interface CapturePreviewModalProps {
  isOpen: boolean
  images: string[]
  onClose: () => void
  onClear: () => void
}

const CapturePreviewModal: React.FC<CapturePreviewModalProps> = ({
  isOpen,
  images,
  onClose,
  onClear,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0)

  if (!isOpen || images.length === 0) return null

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = images[currentIndex]
    link.download = `smile_capture_${currentIndex + 1}.jpg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleClearAll = () => {
    setCurrentIndex(0)
    onClear()
    onClose()
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '20px',
          maxWidth: '90vw',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          gap: '15px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #e0e0e0',
            paddingBottom: '10px',
          }}
        >
          <h3 style={{ margin: 0 }}>
            캡처된 사진 미리보기 ({currentIndex + 1}/{images.length})
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '0 5px',
            }}
          >
            ×
          </button>
        </div>

        {/* 이미지 표시 영역 */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
            backgroundColor: '#f5f5f5',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
        >
          <img
            src={images[currentIndex]}
            alt={`Capture ${currentIndex + 1}`}
            style={{
              maxWidth: '100%',
              maxHeight: '60vh',
              objectFit: 'contain',
            }}
          />

          {/* 이전/다음 버튼 (이미지가 여러 개일 때만) */}
          {images.length > 1 && (
            <>
              <button
                onClick={handlePrevious}
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  fontSize: '20px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ‹
              </button>
              <button
                onClick={handleNext}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  fontSize: '20px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ›
              </button>
            </>
          )}
        </div>

        {/* 캡처 정보 */}
        <div
          style={{
            backgroundColor: '#f0f0f0',
            padding: '10px',
            borderRadius: '6px',
            fontSize: '14px',
            color: '#666',
          }}
        >
          <div>📸 웃음 감지로 자동 캡처된 사진</div>
          <div>📏 크기: 1280x480px (아티스트 | 팬)</div>
          <div>🕐 캡처 시각: {new Date().toLocaleTimeString()}</div>
        </div>

        {/* 액션 버튼들 */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleDownload}
              style={{
                padding: '8px 16px',
                backgroundColor: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              💾 현재 사진 다운로드
            </button>
            <button
              onClick={handleClearAll}
              style={{
                padding: '8px 16px',
                backgroundColor: '#f44336',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              🗑️ 모두 삭제
            </button>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              backgroundColor: '#757575',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            닫기
          </button>
        </div>

        {/* 썸네일 리스트 (이미지가 여러 개일 때) */}
        {images.length > 1 && (
          <div
            style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              padding: '10px 0',
              borderTop: '1px solid #e0e0e0',
            }}
          >
            {images.map((img, idx) => (
              <div
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                style={{
                  minWidth: '80px',
                  height: '60px',
                  backgroundImage: `url(${img})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  border: currentIndex === idx ? '2px solid #2196F3' : '2px solid transparent',
                  opacity: currentIndex === idx ? 1 : 0.7,
                  transition: 'all 0.2s',
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CapturePreviewModal
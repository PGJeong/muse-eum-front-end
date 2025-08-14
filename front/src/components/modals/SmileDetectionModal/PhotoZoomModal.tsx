import React from 'react'

interface PhotoZoomModalProps {
  isOpen: boolean
  onClose: () => void
  imageUrl: string
  alt: string
}

const PhotoZoomModal: React.FC<PhotoZoomModalProps> = ({ isOpen, onClose, imageUrl, alt }) => {
  console.log('PhotoZoomModal 렌더링:', { isOpen, imageUrl, alt })
  if (!isOpen) return null

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={handleBackgroundClick}
    >
      <div className="relative max-w-[90vw] max-h-[90vh] bg-white rounded-lg shadow-2xl overflow-hidden">
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 text-white rounded-full p-2 hover:bg-opacity-70 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* 이미지 */}
        <div className="flex items-center justify-center p-4">
          <img
            src={imageUrl}
            alt={alt}
            className="max-w-full max-h-full object-contain"
            style={{ maxHeight: 'calc(90vh - 2rem)' }}
          />
        </div>
      </div>
    </div>
  )
}

export default PhotoZoomModal

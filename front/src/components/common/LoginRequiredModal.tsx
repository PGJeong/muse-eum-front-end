import React from 'react'
import { useNavigate } from 'react-router-dom'

interface LoginRequiredModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  message?: string
}

const LoginRequiredModal: React.FC<LoginRequiredModalProps> = ({
  isOpen,
  onClose,
  title: _title,
  message: _message
}) => {
  const navigate = useNavigate()

  const handleLogin = () => {
    onClose()
    navigate('/login')
  }

  // 모달이 열렸을 때 배경 스크롤 방지
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center min-h-screen w-full"
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999
      }}
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(4px)',
          zIndex: 9999
        }}
      />
      
      {/* Modal */}
      <div 
        className="relative bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-sm w-full mx-4 transform transition-all duration-300 border border-gray-100 z-[10000]"
        style={{
          position: 'relative',
          zIndex: 10000,
          maxWidth: '24rem',
          width: '100%',
          margin: '0 1rem',
          transform: 'translateZ(0)',
          transition: 'all 0.3s ease'
        }}
      >
        {/* Content */}
        <div className="px-6 py-8 text-center">
          {/* Icon */}
          <div className="w-12 h-12 bg-[#F56386] rounded-xl flex items-center justify-center mx-auto mb-5 shadow-lg">
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            로그인이 필요한 서비스입니다
          </h3>
          
          <p className="text-gray-600 text-sm leading-relaxed mb-6">
            이 서비스를 이용하려면 로그인이 필요합니다.
          </p>
          
          {/* Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleLogin}
              className="flex-1 py-2 px-3 bg-[#F56386] text-white font-semibold rounded-xl hover:bg-[#d35977] transition-all duration-300 shadow-lg hover:shadow-xl transform backdrop-blur-sm text-sm"
            >
              로그인하기
            </button>
            
            <button
              onClick={onClose}
              className="flex-1 py-2 px-3 border-2 border-gray-400 text-gray-600 bg-white/80 backdrop-blur-sm font-medium hover:bg-red-500 hover:border-red-500 hover:text-white transition-all duration-200 rounded-xl text-sm"
            >
              취소
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginRequiredModal

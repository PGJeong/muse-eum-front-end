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
  title = '로그인이 필요한 서비스입니다',
  message = '이 서비스를 이용하려면 로그인이 필요합니다.'
}) => {
  const navigate = useNavigate()

  const handleLogin = () => {
    onClose()
    navigate('/login')
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 transform transition-all">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">
            {title}
          </h3>
        </div>
        
        {/* Content */}
        <div className="px-6 py-4">
          <p className="text-gray-600 text-sm leading-relaxed">
            {message}
          </p>
        </div>
        
        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleLogin}
            className="px-4 py-2 text-sm font-medium bg-[#F56386] text-white rounded-lg hover:bg-[#e55a7a] transition-colors"
          >
            로그인하기
          </button>
        </div>
      </div>
    </div>
  )
}

export default LoginRequiredModal

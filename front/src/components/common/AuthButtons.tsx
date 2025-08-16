import React from 'react'
import { Link } from 'react-router-dom'

interface AuthButtonsProps {
  isAuthenticated: boolean
  onLogout: () => void
  isMobile?: boolean
}

const AuthButtons: React.FC<AuthButtonsProps> = ({ 
  isAuthenticated, 
  onLogout, 
  isMobile = false 
}) => {
  if (!isAuthenticated) {
    if (isMobile) {
      return (
        <>
          <Link
            to="/login"
            className="block px-3 py-2 rounded-lg text-base font-medium border-2 border-[#F56386] text-[#F56386] bg-white/80 backdrop-blur-sm hover:bg-[#F56386] hover:text-white transition-all duration-200"
          >
            로그인
          </Link>
        </>
      )
    }

    return (
      <>
        <Link
          to="/login"
          className="border-2 border-[#F56386] text-[#F56386] bg-white/80 backdrop-blur-sm px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#F56386] hover:text-white transition-all duration-200"
        >
          로그인
        </Link>
      </>
    )
  }

  if (isMobile) {
    return (
      <>
        <Link
          to="/mypage"
          className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:text-[#F56386] hover:bg-[#feedf2] transition-all duration-200"
        >
          마이페이지
        </Link>
        <button
          onClick={onLogout}
          className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium border-2 border-[#F56386] text-[#F56386] bg-white/80 backdrop-blur-sm hover:bg-[#F56386] hover:text-white transition-all duration-200"
        >
          로그아웃
        </button>
      </>
    )
  }

  return (
    <>
      <Link
        to="/mypage"
        className="text-gray-700 hover:text-[#F56386] px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-[#feedf2]"
      >
        마이페이지
      </Link>
      <div className="w-2"></div>
      <button
        onClick={onLogout}
        className="border-2 border-[#F56386] text-[#F56386] bg-white/80 backdrop-blur-sm px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#F56386] hover:text-white transition-all duration-200"
      >
        로그아웃
      </button>
    </>
  )
}

export default AuthButtons 
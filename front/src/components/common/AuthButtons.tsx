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
            className="block px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:text-purple-600 hover:bg-purple-50 transition-all duration-200"
          >
            로그인
          </Link>
          <Link
            to="/signup"
            className="block px-3 py-2 rounded-lg text-base font-medium bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 transition-all duration-200 mt-2"
          >
            회원가입
          </Link>
        </>
      )
    }

    return (
      <>
        <Link
          to="/login"
          className="text-gray-700 hover:text-purple-600 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-purple-50"
        >
          로그인
        </Link>
        <Link
          to="/signup"
          className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform"
        >
          회원가입
        </Link>
      </>
    )
  }

  if (isMobile) {
    return (
      <>
        <Link
          to="/mypage"
          className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:text-purple-600 hover:bg-purple-50 transition-all duration-200"
        >
          마이페이지
        </Link>
        <button
          onClick={onLogout}
          className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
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
        className="text-gray-700 hover:text-purple-600 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-purple-50"
      >
        마이페이지
      </Link>
      <button
        onClick={onLogout}
        className="text-gray-700 hover:text-red-600 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-red-50"
      >
        로그아웃
      </button>
    </>
  )
}

export default AuthButtons 
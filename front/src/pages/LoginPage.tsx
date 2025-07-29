import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'

interface LoginFormData {
  email: string
  password: string
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const { login, isLoading, error, clearError, checkTokenStorage } = useAuthStore()
  
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: ''
  })

  // 입력 필드 변경 핸들러
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // 입력 시 에러 메시지 초기화
    if (error) {
      clearError()
    }
  }

  // 토큰 저장 상태 확인 (디버깅용)
  const handleCheckTokens = () => {
    const hasTokens = checkTokenStorage()
    console.log('토큰 저장 상태:', hasTokens)
    
    // localStorage 내용 직접 확인
    const accessToken = localStorage.getItem('accessToken')
    const refreshToken = localStorage.getItem('refreshToken')
    
    console.log('localStorage 내용:')
    console.log('- accessToken:', accessToken ? `${accessToken.substring(0, 20)}...` : '없음')
    console.log('- refreshToken:', refreshToken ? `${refreshToken.substring(0, 20)}...` : '없음')
    
    alert(`토큰 저장 상태: ${hasTokens ? '저장됨' : '없음'}\n액세스 토큰: ${accessToken ? '있음' : '없음'}\n리프레시 토큰: ${refreshToken ? '있음' : '없음'}`)
  }

  // 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // 이메일 유효성 검사
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      alert('올바른 이메일 형식을 입력해주세요.')
      return
    }

    // 비밀번호 유효성 검사
    if (formData.password.length < 1) {
      alert('비밀번호를 입력해주세요.')
      return
    }

    try {
      // 로그인 전 토큰 상태 확인
      console.log('로그인 전 토큰 상태 확인:')
      checkTokenStorage()
      
      // useAuthStore의 login 함수 사용 (토큰 저장 로직 포함)
      await login(formData)
      
      // 로그인 후 토큰 상태 확인
      console.log('로그인 후 토큰 상태 확인:')
      const hasTokens = checkTokenStorage()
      
      if (hasTokens) {
        alert('로그인이 완료되었습니다! 토큰이 성공적으로 저장되었습니다.')
      } else {
        alert('로그인은 완료되었지만 토큰 저장에 문제가 있을 수 있습니다.')
      }
      
      // 모든 사용자 타입에 대해 홈페이지로 리다이렉트
      navigate('/')
      
    } catch (error) {
      console.error('Login error:', error)
      // 에러 메시지는 useAuthStore에서 관리되므로 별도 처리 불필요
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-2xl">M</span>
          </div>
          <h2 className="mt-6 text-center text-4xl font-extrabold text-gray-900">
            로그인
          </h2>
          <p className="mt-2 text-center text-lg text-gray-600">
            Museeum에 오신 것을 환영합니다
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8 space-y-6">
            {/* 에러 메시지 표시 */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}
            
            <div>
              <label htmlFor="email" className="block text-lg font-semibold text-gray-700 mb-2">
                이메일
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                placeholder="example@email.com"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-lg font-semibold text-gray-700 mb-2">
                비밀번호
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                placeholder="비밀번호를 입력해주세요"
                disabled={isLoading}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                  disabled={isLoading}
                />
                <label htmlFor="remember-me" className="ml-3 block text-lg text-gray-700">
                  로그인 상태 유지
                </label>
              </div>

              <div className="text-lg">
                <a href="#" className="font-semibold text-purple-600 hover:text-purple-500 transition-colors duration-200">
                  비밀번호 찾기
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-4 px-6 border border-transparent text-lg font-semibold rounded-xl text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? '로그인 중...' : '로그인'}
            </button>
            
            {/* 디버깅용 토큰 확인 버튼 */}
            <button
              type="button"
              onClick={handleCheckTokens}
              className="w-full py-2 px-4 border border-gray-300 rounded-lg text-sm text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
            >
              토큰 저장 상태 확인 (디버깅)
            </button>
          </div>

          <div className="text-center">
            <p className="text-lg text-gray-600">
              계정이 없으신가요?{' '}
              <Link to="/signup" className="font-semibold text-purple-600 hover:text-purple-500 transition-colors duration-200">
                회원가입하기
              </Link>
            </p>
          </div>

          {/* 사용자 타입 정보 */}
          <div className="bg-blue-50/80 backdrop-blur-sm border border-blue-200/50 rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-4">로그인 가능한 계정 유형</h3>
            <div className="space-y-3 text-base text-blue-700">
              <div className="flex items-center">
                <span className="w-3 h-3 bg-blue-500 rounded-full mr-3"></span>
                <span>팬 계정 - 아티스트와 영상통화를 즐기세요</span>
              </div>
              <div className="flex items-center">
                <span className="w-3 h-3 bg-blue-500 rounded-full mr-3"></span>
                <span>매니저 계정 - 이벤트를 관리하세요</span>
              </div>
              <div className="flex items-center">
                <span className="w-3 h-3 bg-blue-500 rounded-full mr-3"></span>
                <span>아티스트 계정 - 매니저가 발급한 계정으로 로그인하세요</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LoginPage 
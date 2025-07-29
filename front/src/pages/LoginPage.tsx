import { authAPI } from '@/api/auth'
import React, { useState } from 'react'
import { Link } from 'react-router-dom'

interface LoginFormData {
  email: string
  password: string
}

const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: ''
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      alert('올바른 이메일 형식을 입력해주세요.')
      return
    }

    if (formData.password.length < 1) {
      alert('비밀번호를 입력해주세요.')
      return
    }

    try {
      // TODO: Implement API call for login
      console.log('Login data:', formData)
      
      // Simulate API call
      await authAPI.login(formData)
      // await new Promise(resolve => setTimeout(resolve, 1000))
      
      // TODO: Handle different user types (fan, manager, artist)
      // For now, simulate successful login
      alert('로그인이 완료되었습니다!')
      // TODO: Redirect to appropriate dashboard based on user type
    } catch (error) {
      console.error('Login error:', error)
      alert('로그인 중 오류가 발생했습니다.')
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
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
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

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-4 px-6 border border-transparent text-lg font-semibold rounded-xl text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform"
            >
              로그인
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

          {/* User Type Information */}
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
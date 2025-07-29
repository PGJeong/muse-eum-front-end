import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import type { FanSignupRequest, ManagerSignupRequest } from '@/types/auth'

type UserType = 'fan' | 'manager'

interface SignupFormData {
  userType: UserType
  name: string
  email: string
  password: string
  confirmPassword: string
  birthDate: string
  phone: string
  // Fan specific fields
  identificationVerified?: boolean
  language: string
  // Manager specific fields
  companyName?: string
  position?: string
}

const SignupPage: React.FC = () => {
  const { signupFan, signupManager, isLoading, error } = useAuthStore()
  const [userType, setUserType] = useState<UserType>('fan')
  const [formData, setFormData] = useState<SignupFormData>({
    userType: 'fan',
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    birthDate: '',
    phone: '',
    identificationVerified: false,
    language: 'ko',
    companyName: '',
    position: ''
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))


  }

  const handleUserTypeChange = (type: UserType) => {
    setUserType(type)
    setFormData(prev => ({
      ...prev,
      userType: type
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Password validation
    if (formData.password !== formData.confirmPassword) {
      alert('비밀번호가 일치하지 않습니다.')
      return
    }

    if (formData.password.length < 8) {
      alert('비밀번호는 8자 이상이어야 합니다.')
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      alert('올바른 이메일 형식을 입력해주세요.')
      return
    }



    // User type specific validation
    if (userType === 'fan') {
      if (!formData.birthDate) {
        alert('생년월일을 입력해주세요.')
        return
      }
      if (!formData.identificationVerified) {
        alert('본인인증을 완료해주세요.')
        return
      }
      if (!formData.language) {
        alert('언어를 선택해주세요.')
        return
      }
    } else if (userType === 'manager') {
      if (!formData.companyName) {
        alert('회사명을 입력해주세요.')
        return
      }
      if (!formData.position) {
        alert('직책을 입력해주세요.')
        return
      }
    }

    try {
      if (userType === 'fan') {
        const fanSignupData: FanSignupRequest = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          birthDate: formData.birthDate,
          identificationVerified: formData.identificationVerified!,
          language: formData.language
        }
        await signupFan(fanSignupData)
      } else {
        const managerSignupData: ManagerSignupRequest = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          companyName: formData.companyName!,
          position: formData.position!
        }
        await signupManager(managerSignupData)
      }
      
      alert('회원가입이 완료되었습니다!')
      // TODO: Redirect to appropriate dashboard based on user type
    } catch (error) {
      console.error('Signup error:', error)
      // Error is already handled by the store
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
            회원가입
          </h2>
          <p className="mt-2 text-center text-lg text-gray-600">
            Museeum과 함께 특별한 경험을 시작하세요
          </p>
        </div>

        {/* User Type Selection */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50">
          <label className="block text-lg font-semibold text-gray-700 mb-4">
            회원 유형 선택
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleUserTypeChange('fan')}
              className={`p-6 rounded-xl border-2 transition-all duration-300 ${
                userType === 'fan'
                  ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-lg scale-105'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-purple-300 hover:shadow-md'
              }`}
            >
              <div className="text-center">
                <div className="text-2xl mb-2">🎤</div>
                <div className="text-lg font-semibold">팬</div>
                <div className="text-sm text-gray-500 mt-1">아티스트와 영상통화</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleUserTypeChange('manager')}
              className={`p-6 rounded-xl border-2 transition-all duration-300 ${
                userType === 'manager'
                  ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-lg scale-105'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-purple-300 hover:shadow-md'
              }`}
            >
              <div className="text-center">
                <div className="text-2xl mb-2">🎪</div>
                <div className="text-lg font-semibold">매니저</div>
                <div className="text-sm text-gray-500 mt-1">이벤트 관리</div>
              </div>
            </button>
          </div>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8 space-y-6">
            {/* Basic Information */}
            <div>
              <label htmlFor="name" className="block text-lg font-semibold text-gray-700 mb-2">
                이름 *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                placeholder="실명을 입력해주세요"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-lg font-semibold text-gray-700 mb-2">
                이메일 *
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
                비밀번호 *
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                placeholder="8자 이상 입력해주세요"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-lg font-semibold text-gray-700 mb-2">
                비밀번호 확인 *
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                placeholder="비밀번호를 다시 입력해주세요"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-lg font-semibold text-gray-700 mb-2">
                휴대폰 번호 *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                placeholder="010-1234-5678"
              />
            </div>

            {/* Fan-specific fields */}
            {userType === 'fan' && (
              <>
                <div>
                  <label htmlFor="birthDate" className="block text-lg font-semibold text-gray-700 mb-2">
                    생년월일 *
                  </label>
                  <input
                    id="birthDate"
                    name="birthDate"
                    type="date"
                    required
                    value={formData.birthDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                  />
                </div>

                <div>
                  <label htmlFor="language" className="block text-lg font-semibold text-gray-700 mb-2">
                    언어 설정 *
                  </label>
                  <select
                    id="language"
                    name="language"
                    required
                    value={formData.language}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                  >
                    <option value="ko">한국어</option>
                    <option value="en">English</option>
                    <option value="ja">日本語</option>
                    <option value="zh">中文</option>
                  </select>
                </div>

                <div className="flex items-center p-4 bg-purple-50 rounded-xl">
                  <input
                    id="identificationVerified"
                    name="identificationVerified"
                    type="checkbox"
                    checked={formData.identificationVerified}
                    onChange={handleInputChange}
                    className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                  />
                  <label htmlFor="identificationVerified" className="ml-3 block text-lg text-gray-700">
                    본인인증을 완료했습니다
                  </label>
                </div>
              </>
            )}

            {/* Manager-specific fields */}
            {userType === 'manager' && (
              <>
                <div>
                  <label htmlFor="companyName" className="block text-lg font-semibold text-gray-700 mb-2">
                    회사명 *
                  </label>
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                    placeholder="소속 회사명을 입력해주세요"
                  />
                </div>

                <div>
                  <label htmlFor="position" className="block text-lg font-semibold text-gray-700 mb-2">
                    직책 *
                  </label>
                  <input
                    id="position"
                    name="position"
                    type="text"
                    required
                    value={formData.position}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                    placeholder="담당 직책을 입력해주세요"
                  />
                </div>
              </>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-4 px-6 border border-transparent text-lg font-semibold rounded-xl text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? '처리 중...' : '회원가입 완료'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-lg text-gray-600">
              이미 계정이 있으신가요?{' '}
              <Link to="/login" className="font-semibold text-purple-600 hover:text-purple-500 transition-colors duration-200">
                로그인하기
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SignupPage 
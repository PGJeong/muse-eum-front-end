import React, { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { useFormValidation } from '@/hooks/useFormValidation'
import FormField from '@/components/forms/FormField'
import ErrorMessage from '@/components/forms/ErrorMessage'
import SubmitButton from '@/components/forms/SubmitButton'
import Logo from '@/components/common/Logo'

interface LoginFormData {
  email: string
  password: string
}

const VALIDATION_RULES = {
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  password: {
    required: true,
    minLength: 1
  }
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const { login, isLoading, error, clearError } = useAuthStore()
  const { errors, validateForm, validateSingleField, clearFieldError } = useFormValidation(VALIDATION_RULES)
  
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: ''
  })

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // 실시간 유효성 검사
    validateSingleField(name, value)
    
    // 전역 에러 메시지 초기화
    if (error) {
      clearError()
    }
  }, [validateSingleField, error, clearError])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    
    // 폼 유효성 검사
    if (!validateForm(formData as unknown as Record<string, string>)) {
      return
    }

    try {
      await login(formData)
      navigate('/')
    } catch (loginError) {
      console.error('Login error:', loginError)
    }
  }, [formData, validateForm, login, navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16">
            <Logo />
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
            <ErrorMessage message={error} />
            
            <FormField
              id="email"
              name="email"
              type="email"
              label="이메일"
              placeholder="example@email.com"
              value={formData.email}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              error={errors.email || undefined}
            />

            <FormField
              id="password"
              name="password"
              type="password"
              label="비밀번호"
              placeholder="비밀번호를 입력해주세요"
              value={formData.password}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              error={errors.password || undefined}
            />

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
            <SubmitButton
              isLoading={isLoading}
              loadingText="로그인 중..."
            >
              로그인
            </SubmitButton>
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
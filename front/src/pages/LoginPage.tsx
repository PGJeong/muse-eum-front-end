import React, { useState, useCallback, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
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
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  password: {
    required: true,
    minLength: 1,
  },
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isLoading, error, clearError } = useAuthStore()
  const { errors, validateForm, validateSingleField } =
    useFormValidation(VALIDATION_RULES)

  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  })

  // 회원가입 성공 메시지 처리
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message)
      // URL에서 state 제거
      navigate(location.pathname, { replace: true })
    }
  }, [location.state, navigate])

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target

      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }))

      // 실시간 유효성 검사
      validateSingleField(name, value)

      // 전역 에러 메시지 초기화
      if (error) {
        clearError()
      }
    },
    [validateSingleField, error, clearError],
  )

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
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
    },
    [formData, validateForm, login, navigate],
  )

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
            {successMessage && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-5 w-5 text-green-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-green-800">
                      {successMessage}
                    </p>
                  </div>
                </div>
              </div>
            )}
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
                <label
                  htmlFor="remember-me"
                  className="ml-3 block text-lg text-gray-700"
                >
                  비밀번호를 잊으셨나요?
                </label>
              </div>

              <div className="text-lg">
                <a
                  href="#"
                  className="font-semibold text-purple-600 hover:text-purple-500 transition-colors duration-200"
                >
                  비밀번호 찾기
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <SubmitButton isLoading={isLoading} loadingText="로그인 중...">
              로그인
            </SubmitButton>
          </div>

          <div className="text-center">
            <p className="text-lg text-gray-600">
              계정이 없으신가요?{' '}
              <Link
                to="/signup"
                className="font-semibold text-purple-600 hover:text-purple-500 transition-colors duration-200"
              >
                회원가입하기
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LoginPage

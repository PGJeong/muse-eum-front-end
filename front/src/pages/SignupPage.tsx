import React, { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { useFormValidation } from '@/hooks/useFormValidation'
import type { FanSignupRequest, ManagerSignupRequest } from '@/types/auth'
import FormField from '@/components/forms/FormField'
import SelectField from '@/components/forms/SelectField'
import CheckboxField from '@/components/forms/CheckboxField'
import ErrorMessage from '@/components/forms/ErrorMessage'
import SubmitButton from '@/components/forms/SubmitButton'
import UserTypeSelector from '@/components/forms/UserTypeSelector'
import Logo from '@/components/common/Logo'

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
  identificationVerified: boolean
  language: string
  // Manager specific fields
  companyName: string
  position: string
}

const VALIDATION_RULES = {
  name: {
    required: true,
    minLength: 2,
    maxLength: 50
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  password: {
    required: true,
    minLength: 8
  },
  confirmPassword: {
    required: true,
    custom: (value: string, formData?: Record<string, string>) => {
      if (formData && value !== formData.password) {
        return '비밀번호가 일치하지 않습니다.'
      }
      return null
    }
  },
  phone: {
    required: true,
    pattern: /^010-\d{4}-\d{4}$/
  },
  birthDate: {
    required: true
  },
  language: {
    required: true
  },
  companyName: {
    required: true,
    minLength: 2
  },
  position: {
    required: true,
    minLength: 2
  }
}

const LANGUAGE_OPTIONS = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'zh', label: '中文' }
]

const SignupPage: React.FC = () => {
  const navigate = useNavigate()
  const { signupFan, signupManager, isLoading, error, clearError } = useAuthStore()
  const { errors, validateForm, validateSingleField, clearFieldError } = useFormValidation(VALIDATION_RULES)
  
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

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked

    const newValue = type === 'checkbox' ? checked : value
    
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }))

    // 실시간 유효성 검사
    if (type !== 'checkbox') {
      validateSingleField(name, value)
    }

    // 전역 에러 메시지 초기화
    if (error) {
      clearError()
    }
  }, [validateSingleField, error, clearError])

  const handleUserTypeChange = useCallback((type: UserType) => {
    setUserType(type)
    setFormData(prev => ({
      ...prev,
      userType: type
    }))
  }, [])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    
    // 폼 유효성 검사
    const formDataForValidation = { ...formData } as unknown as Record<string, string>
    if (!validateForm(formDataForValidation)) {
      return
    }

    // 사용자 타입별 추가 검증
    if (userType === 'fan' && !formData.identificationVerified) {
      alert('본인인증을 완료해주세요.')
      return
    }

    try {
      if (userType === 'fan') {
        const fanSignupData: FanSignupRequest = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          birthDate: formData.birthDate,
          identificationVerified: formData.identificationVerified,
          language: formData.language
        }
        await signupFan(fanSignupData)
      } else {
        const managerSignupData: ManagerSignupRequest = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          companyName: formData.companyName,
          position: formData.position
        }
        await signupManager(managerSignupData)
      }
      
      alert('회원가입이 완료되었습니다!')
      navigate('/')
    } catch (signupError) {
      console.error('Signup error:', signupError)
    }
  }, [formData, userType, validateForm, signupFan, signupManager, navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16">
            <Logo />
          </div>
          <h2 className="mt-6 text-center text-4xl font-extrabold text-gray-900">
            회원가입
          </h2>
          <p className="mt-2 text-center text-lg text-gray-600">
            Museeum과 함께 특별한 경험을 시작하세요
          </p>
        </div>

        <UserTypeSelector
          selectedType={userType}
          onTypeChange={handleUserTypeChange}
          disabled={isLoading}
        />

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8 space-y-6">
            <ErrorMessage message={error} />
            
            <FormField
              id="name"
              name="name"
              type="text"
              label="이름"
              placeholder="실명을 입력해주세요"
              value={formData.name}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              error={errors.name || undefined}
            />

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
              placeholder="8자 이상 입력해주세요"
              value={formData.password}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              error={errors.password || undefined}
            />

            <FormField
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              label="비밀번호 확인"
              placeholder="비밀번호를 다시 입력해주세요"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              error={errors.confirmPassword || undefined}
            />

            <FormField
              id="phone"
              name="phone"
              type="tel"
              label="휴대폰 번호"
              placeholder="010-1234-5678"
              value={formData.phone}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              error={errors.phone || undefined}
            />

            {/* Fan-specific fields */}
            {userType === 'fan' && (
              <>
                <FormField
                  id="birthDate"
                  name="birthDate"
                  type="date"
                  label="생년월일"
                  placeholder=""
                  value={formData.birthDate}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                  error={errors.birthDate || undefined}
                />

                <SelectField
                  id="language"
                  name="language"
                  label="언어 설정"
                  value={formData.language}
                  onChange={handleInputChange}
                  options={LANGUAGE_OPTIONS}
                  required
                  disabled={isLoading}
                  error={errors.language || undefined}
                />

                <div className="p-4 bg-purple-50 rounded-xl">
                  <CheckboxField
                    id="identificationVerified"
                    name="identificationVerified"
                    label="본인인증을 완료했습니다"
                    checked={formData.identificationVerified}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  />
                </div>
              </>
            )}

            {/* Manager-specific fields */}
            {userType === 'manager' && (
              <>
                <FormField
                  id="companyName"
                  name="companyName"
                  type="text"
                  label="회사명"
                  placeholder="소속 회사명을 입력해주세요"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                  error={errors.companyName || undefined}
                />

                <FormField
                  id="position"
                  name="position"
                  type="text"
                  label="직책"
                  placeholder="담당 직책을 입력해주세요"
                  value={formData.position}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                  error={errors.position || undefined}
                />
              </>
            )}
          </div>

          <div>
            <SubmitButton
              isLoading={isLoading}
              loadingText="처리 중..."
            >
              회원가입 완료
            </SubmitButton>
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
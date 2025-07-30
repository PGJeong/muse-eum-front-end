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
  // Fan specific fields
  birthDate: string
  identificationVerified: boolean
  language: string
  // Manager specific fields
  phone: string
  groupName: string
  groupImage: File | undefined
}

// 기본 유효성 검사 규칙 (공통 필드)
const BASE_VALIDATION_RULES = {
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
  }
}

// FAN 전용 유효성 검사 규칙
const FAN_VALIDATION_RULES = {
  ...BASE_VALIDATION_RULES,
  birthDate: {
    required: true
  },
  language: {
    required: true
  }
}

// MANAGER 전용 유효성 검사 규칙
const MANAGER_VALIDATION_RULES = {
  ...BASE_VALIDATION_RULES,
  groupName: {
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
  
  const [userType, setUserType] = useState<UserType>('fan')
  
  // 사용자 타입에 따른 유효성 검사 규칙 선택
  const validationRules = userType === 'fan' ? FAN_VALIDATION_RULES : MANAGER_VALIDATION_RULES
  const { errors, validateForm, validateSingleField } = useFormValidation(validationRules)
  const [formData, setFormData] = useState<SignupFormData>({
    userType: 'fan',
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    // Fan specific fields
    birthDate: '',
    identificationVerified: false,
    language: 'ko',
    // Manager specific fields
    phone: '',
    groupName: '',
    groupImage: undefined
  })

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked

    const newValue = type === 'checkbox' ? checked : value
    
    setFormData((prev: SignupFormData) => ({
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

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || undefined
    setFormData((prev: SignupFormData) => ({
      ...prev,
      groupImage: file
    }))
  }, [])

  const handleUserTypeChange = useCallback((type: UserType) => {
    setUserType(type)
    setFormData((prev: SignupFormData) => ({
      ...prev,
      userType: type
    }))
  }, [])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    
    console.log('회원가입 폼 제출 시작:', { userType, formData })
    
    // 폼 유효성 검사 - 사용자 타입에 따라 필요한 필드만 검증
    const formDataForValidation = { ...formData } as unknown as Record<string, string>
    
    console.log('현재 유효성 검사 규칙:', Object.keys(validationRules))
    console.log('검증할 폼 데이터:', formDataForValidation)
    
    // 사용자 타입별 수동 유효성 검사
    let isValid = true
    const newErrors: Record<string, string | null> = {}
    
    // 공통 필드 검증
    const commonFields = ['name', 'email', 'password', 'confirmPassword', 'phone']
    commonFields.forEach(field => {
      const error = validateSingleField(field, formDataForValidation[field] || '')
      if (error) {
        newErrors[field] = error
        isValid = false
      }
    })
    
    // FAN 전용 필드 검증
    if (userType === 'fan') {
      const fanFields = ['birthDate', 'language']
      fanFields.forEach(field => {
        const error = validateSingleField(field, formDataForValidation[field] || '')
        if (error) {
          newErrors[field] = error
          isValid = false
        }
      })
    }
    
    // MANAGER 전용 필드 검증
    if (userType === 'manager') {
      const managerFields = ['groupName']
      managerFields.forEach(field => {
        const error = validateSingleField(field, formDataForValidation[field] || '')
        if (error) {
          newErrors[field] = error
          isValid = false
        }
      })
    }
    
    if (!isValid) {
      console.log('폼 유효성 검사 실패:', newErrors)
      return
    }

    // 사용자 타입별 추가 검증
    if (userType === 'fan' && !formData.identificationVerified) {
      alert('본인인증을 완료해주세요.')
      return
    }

    // 매니저의 경우 그룹명 필수 체크
    if (userType === 'manager' && !formData.groupName.trim()) {
      alert('그룹이름을 입력해주세요.')
      return
    }

    try {
      console.log('API 호출 시작:', userType)
      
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
        console.log('팬 회원가입 데이터:', fanSignupData)
        await signupFan(fanSignupData)
      } else {
        const managerSignupData: ManagerSignupRequest = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          groupName: formData.groupName,
          groupImage: formData.groupImage
        }
        console.log('매니저 회원가입 데이터:', managerSignupData)
        await signupManager(managerSignupData)
      }
      
      console.log('회원가입 성공, 로그인 페이지로 이동')
      alert('회원가입이 완료되었습니다! 로그인 페이지로 이동합니다.')
      navigate('/login')
    } catch (signupError) {
      console.error('회원가입 에러:', signupError)
      // 추가적인 에러 정보 표시 (useAuthStore의 error와 중복되지 않도록)
      if (signupError instanceof Error) {
        console.error('에러 메시지:', signupError.message)
      }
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
                  id="groupName"
                  name="groupName"
                  type="text"
                  label="그룹이름"
                  placeholder="관리할 그룹명을 입력해주세요"
                  value={formData.groupName}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                  error={errors.groupName || undefined}
                />

                <div className="space-y-2">
                  <label htmlFor="groupImage" className="block text-sm font-medium text-gray-700">
                    그룹 이미지 (선택사항)
                  </label>
                  <input
                    type="file"
                    id="groupImage"
                    name="groupImage"
                    accept="image/*"
                    onChange={handleFileChange}
                    disabled={isLoading}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100 disabled:opacity-50"
                  />
                  {formData.groupImage && (
                    <p className="text-sm text-gray-600">
                      선택된 파일: {formData.groupImage.name}
                    </p>
                  )}
                </div>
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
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
import EmailVerification from '@/components/forms/EmailVerification'
import PasswordConfirmField from '@/components/forms/PasswordConfirmField'
import EmailDuplicateCheck from '@/components/forms/EmailDuplicateCheck'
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
  agencyName: string // 소속사명 추가
  groupName: string
  profileImg: File | undefined // groupImage를 profileImg로 변경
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
  agencyName: {
    required: true,
    minLength: 2
  },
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
  const [isEmailVerified, setIsEmailVerified] = useState(false)
  const [isEmailDuplicateChecked, setIsEmailDuplicateChecked] = useState(false)
  const [isEmailAvailable, setIsEmailAvailable] = useState(false)

  // 사용자 타입에 따른 유효성 검사 규칙 선택
  const validationRules = userType === 'fan' ? FAN_VALIDATION_RULES : MANAGER_VALIDATION_RULES
  const { errors, validateSingleField } = useFormValidation(validationRules)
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
    agencyName: '',
    groupName: '',
    profileImg: undefined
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

    // 이메일이 변경되면 인증 상태와 중복 확인 상태 초기화
    if (name === 'email') {
      setIsEmailVerified(false)
      setIsEmailDuplicateChecked(false)
      setIsEmailAvailable(false)
    }
  }, [validateSingleField, error, clearError])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || undefined
    setFormData((prev: SignupFormData) => ({
      ...prev,
      profileImg: file
    }))
  }, [])

  const handleUserTypeChange = useCallback((type: UserType) => {
    setUserType(type)
    setFormData((prev: SignupFormData) => ({
      ...prev,
      userType: type
    }))
  }, [])

  const handleEmailVerificationComplete = useCallback((verified: boolean) => {
    setIsEmailVerified(verified)
  }, [])

  const handleEmailDuplicateCheck = useCallback((isAvailable: boolean) => {
    setIsEmailDuplicateChecked(true)
    setIsEmailAvailable(isAvailable)
  }, [])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    
    console.log('회원가입 폼 제출 시작:', { userType, formData, isEmailVerified })
    
    // 이메일 인증 확인
    if (!isEmailVerified) {
      console.error('이메일 인증이 완료되지 않았습니다.')
      return
    }
    
    // 이메일 중복 확인 확인
    if (!isEmailDuplicateChecked || !isEmailAvailable) {
      console.error('이메일 중복 확인이 완료되지 않았습니다.')
      return
    }
    
    // 폼 유효성 검사 - 사용자 타입에 따라 필요한 필드만 검증
    const formDataForValidation = { ...formData } as unknown as Record<string, string>
    
    console.log('현재 유효성 검사 규칙:', Object.keys(validationRules))
    console.log('검증할 폼 데이터:', formDataForValidation)
    
    // 사용자 타입별 수동 유효성 검사
    let isValid = true
    const newErrors: Record<string, string | null> = {}
    
    // 공통 필드 검증
    const commonFields = ['name', 'email', 'password', 'confirmPassword']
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
      const managerFields = ['agencyName', 'groupName']
      managerFields.forEach(field => {
        const error = validateSingleField(field, formDataForValidation[field] || '')
        if (error) {
          newErrors[field] = error
          isValid = false
        }
      })
    }
    
    if (!isValid) {
      console.error('폼 유효성 검사 실패:', newErrors)
      return
    }

    try {
      if (userType === 'fan') {
        const fanSignupData: FanSignupRequest = {
          name: formData.name || '',
          email: formData.email || '',
          password: formData.password || '',
          birthDate: formData.birthDate || '',
          language: formData.language || '',
          identificationVerified: formData.identificationVerified
        }
        
        await signupFan(fanSignupData)
      } else {
        const managerSignupData: ManagerSignupRequest = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          agencyName: formData.agencyName,
          groupName: formData.groupName,
          profileImg: formData.profileImg
        }
        
        await signupManager(managerSignupData)
      }
      
      // 회원가입 성공 시 성공 알림과 함께 로그인 페이지로 이동
      alert('회원가입이 완료되었습니다! 로그인 페이지로 이동합니다.')
      navigate('/login', { 
        state: { 
          message: '회원가입이 완료되었습니다. 로그인해주세요.' 
        } 
      })
    } catch (error) {
      console.error('회원가입 에러:', error)
    }
  }, [userType, formData, isEmailVerified, validateSingleField, signupFan, signupManager, navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-red-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Logo />
        </div>

        {/* 회원가입 폼 */}
        <div className="bg-white rounded-xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">회원가입</h2>
            <p className="text-gray-600">계정을 생성하고 서비스를 이용해보세요</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 사용자 타입 선택 */}
            <UserTypeSelector
              selectedType={userType}
              onTypeChange={handleUserTypeChange}
            />

            {/* 이름 */}
            <FormField
              id="name"
              label="이름"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="이름을 입력하세요"
              error={errors.name || undefined}
            />

            {/* 이메일 */}
            <div className="space-y-3">
              <FormField
                id="email"
                label="이메일"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="이메일을 입력하세요"
                error={errors.email || undefined}
              />
              
              {/* 이메일 중복 확인 */}
              {formData.email && !errors.email && (
                <EmailDuplicateCheck
                email={formData.email}
                onDuplicateCheck={handleEmailDuplicateCheck}
                disabled={!formData.email || !!errors.email}
              />
            )}
            
            {/* 이메일 인증 */}
            {formData.email && !errors.email && isEmailDuplicateChecked && isEmailAvailable && (
                <EmailVerification
                  email={formData.email}
                  onVerificationComplete={handleEmailVerificationComplete}
                  disabled={!formData.email || !!errors.email}
                />
              )}
            </div>

            {/* 비밀번호 */}
            <FormField
              id="password"
              label="비밀번호"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="비밀번호를 입력하세요"
              error={errors.password || undefined}
            />

            {/* 비밀번호 확인 */}
            <PasswordConfirmField
              id="confirmPassword"
              label="비밀번호 확인"
              name="confirmPassword"
              value={formData.confirmPassword}
              password={formData.password}
              onChange={handleInputChange}
              placeholder="비밀번호를 다시 입력하세요"
              error={errors.confirmPassword || undefined}
            />

            {/* 사용자 타입별 필드 */}
            {userType === 'fan' ? (
              <>
                {/* 생년월일 */}
                <FormField
                  id="birthDate"
                  label="생년월일"
                  name="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={handleInputChange}
                  placeholder="생년월일을 선택하세요"
                  error={errors.birthDate || undefined}
                />

                {/* 언어 선택 */}
                <SelectField
                  id="language"
                  label="언어"
                  name="language"
                  value={formData.language}
                  onChange={handleInputChange}
                  options={LANGUAGE_OPTIONS}
                  error={errors.language || undefined}
                />

                {/* 본인인증 동의 */}
                <CheckboxField
                  id="identificationVerified"
                  label="본인인증에 동의합니다"
                  name="identificationVerified"
                  checked={formData.identificationVerified}
                  onChange={handleInputChange}
                />
              </>
            ) : (
              <>
                {/* 소속사명 */}
                <FormField
                  id="agencyName"
                  label="소속사명"
                  name="agencyName"
                  type="text"
                  value={formData.agencyName}
                  onChange={handleInputChange}
                  placeholder="소속사명을 입력하세요"
                  error={errors.agencyName || undefined}
                />

                {/* 그룹명 */}
                <FormField
                  id="groupName"
                  label="그룹명"
                  name="groupName"
                  type="text"
                  value={formData.groupName}
                  onChange={handleInputChange}
                  placeholder="그룹명을 입력하세요"
                  error={errors.groupName || undefined}
                />

                {/* 그룹 이미지 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    그룹 이미지
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </>
            )}

            {/* 에러 메시지 */}
            {error && <ErrorMessage message={error} />}

            {/* 제출 버튼 */}
            <SubmitButton
              isLoading={isLoading}
              loadingText="가입 중..."
              disabled={!isEmailVerified || !isEmailDuplicateChecked || !isEmailAvailable}
            >
              회원가입
            </SubmitButton>
          </form>

          {/* 로그인 링크 */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              이미 계정이 있으신가요?{' '}
              <Link
                to="/login"
                className="font-medium text-purple-600 hover:text-purple-500 transition-colors"
              >
                로그인하기
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SignupPage 
import React, { useState, useCallback } from 'react'
import FormField from '@/components/forms/FormField'
import ErrorMessage from '@/components/forms/ErrorMessage'
import { useFormValidation } from '@/hooks/useFormValidation'

interface CommonFieldsProps {
  name: string
  nickname: string
  email: string
  onFieldChange: (field: string, value: string) => void
  errors: Record<string, string | null>
  onNicknameCheckResult?: (result: {
    available: boolean
    message?: string
  } | null) => void
}

const CommonFields: React.FC<CommonFieldsProps> = ({
  name,
  nickname,
  email,
  onFieldChange,
  errors,
  onNicknameCheckResult
}) => {
  const [isCheckingNickname, setIsCheckingNickname] = useState(false)
  const [nicknameCheckResult, setNicknameCheckResult] = useState<{
    available: boolean
    message?: string
  } | null>(null)

  const { validateSingleField } = useFormValidation({
    nickname: {
      required: true,
      minLength: 2,
      maxLength: 20
    },
    email: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    }
  })

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    onFieldChange(name, value)
    
    // 실시간 유효성 검사
    const error = validateSingleField(name, value)
    if (error) {
      // 에러 처리는 부모 컴포넌트에서 관리
    }

    // 닉네임 변경 시 중복 체크 결과 초기화
    if (name === 'nickname') {
      setNicknameCheckResult(null)
      onNicknameCheckResult?.(null)
    }
  }, [onFieldChange, validateSingleField, onNicknameCheckResult])

  const handleNicknameCheck = useCallback(async () => {
    if (!nickname || nickname.length < 2) {
      const result = {
        available: false,
        message: '닉네임을 2자 이상 입력해주세요.'
      }
      setNicknameCheckResult(result)
      onNicknameCheckResult?.(result)
      return
    }

    setIsCheckingNickname(true)
    setNicknameCheckResult(null)
    onNicknameCheckResult?.(null)

    try {
      // API 연동 시 실제 API 호출로 변경
      console.log('닉네임 중복 체크:', nickname)
      
      // 임시 중복 체크 로직 (API 연동 시 실제 API 호출로 변경)
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // 임시로 랜덤하게 사용 가능/불가능 결정
      const isAvailable = Math.random() > 0.5
      
      const result = {
        available: isAvailable,
        message: isAvailable 
          ? '사용 가능한 닉네임입니다.' 
          : '이미 사용 중인 닉네임입니다.'
      }
      
      setNicknameCheckResult(result)
      onNicknameCheckResult?.(result)
    } catch (error) {
      const result = {
        available: false,
        message: '닉네임 중복 체크에 실패했습니다.'
      }
      setNicknameCheckResult(result)
      onNicknameCheckResult?.(result)
    } finally {
      setIsCheckingNickname(false)
    }
  }, [nickname, onNicknameCheckResult])

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">기본 정보</h2>
      
      {/* 이름 (수정 불가) */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          이름
        </label>
        <input
          type="text"
          value={name}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500 cursor-not-allowed"
        />
        <p className="text-xs text-gray-500 mt-1">이름은 수정할 수 없습니다.</p>
      </div>

      {/* 닉네임 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          닉네임
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            name="nickname"
            value={nickname}
            onChange={handleInputChange}
            placeholder="닉네임을 입력하세요"
            className={`flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 ${
              errors.nickname ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          <button
            type="button"
            onClick={handleNicknameCheck}
            disabled={isCheckingNickname || !nickname}
            className="px-4 py-2 bg-purple-600 text-white rounded-md text-sm font-medium hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isCheckingNickname ? '확인 중...' : '중복 체크'}
          </button>
        </div>
        
        {errors.nickname && (
          <p className="text-red-500 text-sm mt-1">{errors.nickname}</p>
        )}
        
        {nicknameCheckResult && (
          <p className={`text-sm mt-1 ${
            nicknameCheckResult.available ? 'text-green-600' : 'text-red-500'
          }`}>
            {nicknameCheckResult.message}
          </p>
        )}
      </div>

      {/* 이메일 */}
      <div className="mb-4">
        <FormField
          label="이메일"
          name="email"
          type="email"
          value={email}
          onChange={handleInputChange}
          placeholder="이메일을 입력하세요"
          error={errors.email}
        />
      </div>
    </div>
  )
}

export default CommonFields 
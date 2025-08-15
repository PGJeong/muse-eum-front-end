import React, { useState, useCallback } from 'react'
import { useFormValidation } from '@/hooks/useFormValidation'
import { checkNickname } from '@/api/auth'

interface CommonFieldsProps {
  name: string
  nickname: string | undefined
  email: string
  userType?: 'FAN' | 'MANAGER' | 'ARTIST'
  onFieldChange: (field: string, value: string) => void
  errors: Record<string, string | undefined>
  onNicknameCheckResult?: (result: {
    available: boolean
    message?: string
  } | null) => void
}

const CommonFields: React.FC<CommonFieldsProps> = ({
  name,
  nickname,
  email,
  userType,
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
      // 실제 API 호출
      const result = await checkNickname(nickname)
      
      setNicknameCheckResult(result)
      onNicknameCheckResult?.(result)
    } catch (error) {
      const result = {
        available: false,
        message: error instanceof Error ? error.message : '닉네임 중복 체크에 실패했습니다.'
      }
      setNicknameCheckResult(result)
      onNicknameCheckResult?.(result)
    } finally {
      setIsCheckingNickname(false)
    }
  }, [nickname, onNicknameCheckResult])

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 mb-8 hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-4">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
          기본 정보
        </h2>
      </div>
      
      <div className="space-y-6">
        {/* 이름 (수정 불가) */}
        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            이름
          </label>
          <div className="relative">
            <input
              type="text"
              value={name}
              disabled
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50/50 text-gray-600 cursor-not-allowed focus:outline-none focus:border-gray-300 transition-all duration-200"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* 닉네임 - FAN 계정에서만 수정 가능 */}
        {userType === 'FAN' ? (
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
              <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              닉네임
            </label>
            <div className="flex space-x-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  name="nickname"
                  value={nickname || ''}
                  onChange={handleInputChange}
                  placeholder="닉네임을 입력하세요"
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200 ${
                    errors.nickname ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-400'
                  }`}
                />
                {nickname && (
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={handleNicknameCheck}
                disabled={isCheckingNickname || !nickname}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:from-blue-600 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {isCheckingNickname ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    확인 중...
                  </div>
                ) : '중복 체크'}
              </button>
            </div>
            
            {errors.nickname && (
              <div className="flex items-center mt-2 text-red-500 text-sm">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {errors.nickname}
              </div>
            )}
            
            {nicknameCheckResult && (
              <div className={`flex items-center mt-2 text-sm ${
                nicknameCheckResult.available ? 'text-green-600' : 'text-red-500'
              }`}>
                {nicknameCheckResult.available ? (
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                {nicknameCheckResult.message}
              </div>
            )}
          </div>
        ) : null}

        {/* 이메일 (수정 불가) */}
        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            이메일
          </label>
          <div className="relative">
            <input
              type="email"
              value={email}
              disabled
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50/50 text-gray-600 cursor-not-allowed focus:outline-none focus:border-gray-300 transition-all duration-200"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CommonFields 
import React, { useState, useCallback, useEffect, useRef } from 'react'
import { sendVerificationCode, verifyEmailCode } from '@/api/auth'
import type { EmailVerificationState } from '@/types/auth'

interface EmailVerificationProps {
  email: string
  onVerificationComplete: (verified: boolean) => void
  disabled?: boolean
}

const EmailVerification: React.FC<EmailVerificationProps> = ({
  email,
  onVerificationComplete,
  disabled = false
}) => {
  const [verificationState, setVerificationState] = useState<EmailVerificationState>({
    isVerified: false,
    isSending: false,
    isChecking: false,
    error: null,
    successMessage: null,
    remainingTime: null
  })

  const [verificationCode, setVerificationCode] = useState<string[]>(['', '', '', '', '', ''])
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // 타이머 관리
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (verificationState.remainingTime && verificationState.remainingTime > 0) {
      interval = setInterval(() => {
        setVerificationState(prev => ({
          ...prev,
          remainingTime: prev.remainingTime ? prev.remainingTime - 1 : null
        }))
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [verificationState.remainingTime])

  // 인증 코드 발송
  const handleSendVerificationCode = useCallback(async () => {
    if (!email || disabled) return

    console.log('이메일 인증 코드 발송 시작:', { email, disabled })

    setVerificationState(prev => ({
      ...prev,
      isSending: true,
      error: null,
      successMessage: null
    }))

    try {
      console.log('sendVerificationCode API 호출:', email)
      const response = await sendVerificationCode(email)
      console.log('이메일 인증 코드 발송 성공:', response)
      
      setVerificationState(prev => ({
        ...prev,
        isSending: false,
        successMessage: '인증 코드가 발송되었습니다.',
        remainingTime: 180 // 3분
      }))
    } catch (error) {
      console.error('이메일 인증 코드 발송 실패:', error)
      setVerificationState(prev => ({
        ...prev,
        isSending: false,
        error: error instanceof Error ? error.message : '인증 코드 발송에 실패했습니다.'
      }))
    }
  }, [email, disabled])

  // 인증 코드 입력 처리
  const handleCodeChange = useCallback((index: number, value: string) => {
    if (value.length > 1) return // 한 글자만 입력 가능

    const newCode = [...verificationCode]
    newCode[index] = value
    setVerificationCode(newCode)

    // 다음 입력 필드로 이동
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }, [verificationCode])

  // 백스페이스 처리
  const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !verificationCode[index] && index > 0) {
      const newCode = [...verificationCode]
      newCode[index - 1] = ''
      setVerificationCode(newCode)
      inputRefs.current[index - 1]?.focus()
    }
  }, [verificationCode])

  // 인증 코드 검증
  const handleVerifyCode = useCallback(async () => {
    const code = verificationCode.join('')
    if (code.length !== 6) return

    console.log('이메일 인증 코드 검증 시작:', { email, code })

    setVerificationState(prev => ({
      ...prev,
      isChecking: true,
      error: null
    }))

    try {
      console.log('verifyEmailCode API 호출:', { email, code })
      const response = await verifyEmailCode(email, code)
      console.log('이메일 인증 코드 검증 응답:', response)
      
      // isSuccess만으로 인증 완료 판단
      if (response.isSuccess) {
        console.log('인증 성공:', response)
        
        setVerificationState(prev => ({
          ...prev,
          isChecking: false,
          isVerified: true,
          successMessage: '이메일 인증이 완료되었습니다.',
          remainingTime: null
        }))
        onVerificationComplete(true)
      } else {
        throw new Error(response.message || '인증에 실패했습니다.')
      }
    } catch (error) {
      console.error('이메일 인증 코드 검증 실패:', error)
      setVerificationState(prev => ({
        ...prev,
        isChecking: false,
        error: error instanceof Error ? error.message : '인증에 실패했습니다.'
      }))
      // 인증 실패 시 코드 초기화
      setVerificationCode(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    }
  }, [verificationCode, email, onVerificationComplete])

  // 재발송 가능 여부
  const canResend = !verificationState.remainingTime || verificationState.remainingTime <= 0

  return (
    <div className="space-y-4">
      {/* 인증 코드 발송 버튼 */}
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={handleSendVerificationCode}
          disabled={disabled || verificationState.isSending || !canResend}
          className="px-4 py-2 bg-purple-600 text-white rounded-md text-sm font-medium hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {verificationState.isSending ? '발송 중...' : '인증 코드 발송'}
        </button>
        
        {verificationState.remainingTime && verificationState.remainingTime > 0 && (
          <span className="text-sm text-gray-500">
            재발송 가능: {Math.floor(verificationState.remainingTime / 60)}:{(verificationState.remainingTime % 60).toString().padStart(2, '0')}
          </span>
        )}
      </div>

      {/* 인증 코드 입력 필드 */}
      {verificationState.successMessage && !verificationState.isVerified && (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">이메일로 발송된 6자리 인증 코드를 입력해주세요.</p>
          
          <div className="flex space-x-2">
            {verificationCode.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { inputRefs.current[index] = el }}
                type="text"
                maxLength={1}
                value={digit}
                onChange={e => handleCodeChange(index, e.target.value)}
                onKeyDown={e => handleKeyDown(index, e)}
                className="w-12 h-12 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0"
              />
            ))}
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={handleVerifyCode}
              disabled={verificationCode.join('').length !== 6 || verificationState.isChecking}
              className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {verificationState.isChecking ? '확인 중...' : '인증 확인'}
            </button>

            {canResend && (
              <button
                type="button"
                onClick={handleSendVerificationCode}
                disabled={verificationState.isSending}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {verificationState.isSending ? '발송 중...' : '재발송'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 에러 메시지 */}
      {verificationState.error && (
        <div className="text-red-500 text-sm">
          {verificationState.error}
        </div>
      )}

      {/* 성공 메시지 */}
      {verificationState.successMessage && (
        <div className="text-green-600 text-sm">
          {verificationState.successMessage}
        </div>
      )}

      {/* 인증 완료 표시 */}
      {verificationState.isVerified && (
        <div className="flex items-center space-x-2 text-green-600">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className="text-sm font-medium">이메일 인증 완료</span>
        </div>
      )}
    </div>
  )
}

export default EmailVerification 
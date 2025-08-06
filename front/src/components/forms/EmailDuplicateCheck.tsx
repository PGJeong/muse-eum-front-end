import React, { useState, useCallback } from 'react'
import { checkEmailDuplicate } from '@/api/auth'

interface EmailDuplicateCheckProps {
  email: string
  onDuplicateCheck: (isAvailable: boolean) => void
  disabled?: boolean
}

const EmailDuplicateCheck: React.FC<EmailDuplicateCheckProps> = ({
  email,
  onDuplicateCheck,
  disabled = false
}) => {
  const [isChecking, setIsChecking] = useState(false)
  const [checkResult, setCheckResult] = useState<{
    isAvailable: boolean
    message: string
  } | null>(null)

  const handleDuplicateCheck = useCallback(async () => {
    if (!email || disabled) return

    setIsChecking(true)
    setCheckResult(null)

    try {
      const response = await checkEmailDuplicate(email)
      
      const result = {
        isAvailable: response.isSuccess,
        message: response.isSuccess 
          ? '사용 가능한 이메일입니다.' 
          : '이미 사용 중인 이메일입니다.'
      }
      
      setCheckResult(result)
      onDuplicateCheck(response.isSuccess)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '이메일 중복 확인에 실패했습니다.'
      setCheckResult({
        isAvailable: false,
        message: errorMessage
      })
      onDuplicateCheck(false)
    } finally {
      setIsChecking(false)
    }
  }, [email, disabled, onDuplicateCheck])

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleDuplicateCheck}
        disabled={disabled || isChecking || !email}
        className={`w-full px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
          disabled || isChecking || !email
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-purple-600 text-white hover:bg-purple-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2'
        }`}
      >
        {isChecking ? '확인 중...' : '이메일 중복 확인'}
      </button>
      
      {checkResult && (
        <div className={`text-sm font-medium ${
          checkResult.isAvailable ? 'text-green-600' : 'text-red-600'
        }`}>
          {checkResult.message}
        </div>
      )}
    </div>
  )
}

export default EmailDuplicateCheck 

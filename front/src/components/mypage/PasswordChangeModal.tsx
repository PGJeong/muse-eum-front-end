import React, { useState, useCallback } from 'react'
import FormField from '@/components/forms/FormField'
import ErrorMessage from '@/components/forms/ErrorMessage'
import SubmitButton from '@/components/forms/SubmitButton'
import { useFormValidation } from '@/hooks/useFormValidation'

interface PasswordChangeModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: { currentPassword: string; newPassword: string; confirmPassword: string }) => void
  isLoading?: boolean
  error?: string | null
}

const PasswordChangeModal: React.FC<PasswordChangeModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  error
}) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const { errors, validateForm, validateSingleField } = useFormValidation({
    currentPassword: {
      required: true
    },
    newPassword: {
      required: true,
      minLength: 8
    },
    confirmPassword: {
      required: true,
      custom: (value: string) => {
        if (value !== formData.newPassword) {
          return '새 비밀번호가 일치하지 않습니다.'
        }
        return null
      }
    }
  })

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    validateSingleField(name, value)
  }, [validateSingleField])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    
    const isValid = validateForm(formData)
    if (isValid) {
      onSubmit(formData)
    }
  }, [formData, validateForm, onSubmit])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">비밀번호 변경</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <FormField
              id="currentPassword"
              label="현재 비밀번호"
              name="currentPassword"
              type="password"
              value={formData.currentPassword}
              onChange={handleInputChange}
              placeholder="현재 비밀번호를 입력하세요"
              error={errors.currentPassword || undefined}
            />

            <FormField
              id="newPassword"
              label="새 비밀번호"
              name="newPassword"
              type="password"
              value={formData.newPassword}
              onChange={handleInputChange}
              placeholder="새 비밀번호를 입력하세요"
              error={errors.newPassword || undefined}
            />

            <FormField
              id="confirmPassword"
              label="새 비밀번호 확인"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="새 비밀번호를 다시 입력하세요"
              error={errors.confirmPassword || undefined}
            />
          </div>

          {error && <ErrorMessage message={error} />}

          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <SubmitButton
              isLoading={isLoading}
              loadingText="변경 중..."
              className="flex-1"
            >
              변경하기
            </SubmitButton>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PasswordChangeModal 
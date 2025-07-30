import { useState, useCallback } from 'react'

interface ValidationRule {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  custom?: (value: string) => string | null
}

interface ValidationRules {
  [key: string]: ValidationRule
}

interface ValidationErrors {
  [key: string]: string | null
}

export const useFormValidation = (rules: ValidationRules) => {
  const [errors, setErrors] = useState<ValidationErrors>({})

  const validateField = useCallback((name: string, value: string): string | null => {
    const rule = rules[name]
    if (!rule) return null

    // Required validation
    if (rule.required && (!value || value.trim() === '')) {
      return '이 필드는 필수입니다.'
    }

    // Skip other validations if field is empty and not required
    if (!value || value.trim() === '') {
      return null
    }

    // Min length validation
    if (rule.minLength && value.length < rule.minLength) {
      return `최소 ${rule.minLength}자 이상 입력해주세요.`
    }

    // Max length validation
    if (rule.maxLength && value.length > rule.maxLength) {
      return `최대 ${rule.maxLength}자까지 입력 가능합니다.`
    }

    // Pattern validation
    if (rule.pattern && !rule.pattern.test(value)) {
      return '올바른 형식이 아닙니다.'
    }

    // Custom validation
    if (rule.custom) {
      return rule.custom(value)
    }

    return null
  }, [rules])

  const validateForm = useCallback((formData: Record<string, string>): boolean => {
    const newErrors: ValidationErrors = {}
    let isValid = true

    // 현재 규칙에 정의된 필드만 검증
    Object.keys(rules).forEach(fieldName => {
      const error = validateField(fieldName, formData[fieldName] || '')
      newErrors[fieldName] = error
      if (error) isValid = false
    })

    setErrors(newErrors)
    return isValid
  }, [rules, validateField])

  const validateSingleField = useCallback((name: string, value: string) => {
    const error = validateField(name, value)
    setErrors(prev => ({
      ...prev,
      [name]: error
    }))
    return error
  }, [validateField])

  const clearErrors = useCallback(() => {
    setErrors({})
  }, [])

  const clearFieldError = useCallback((name: string) => {
    setErrors(prev => ({
      ...prev,
      [name]: null
    }))
  }, [])

  return {
    errors,
    validateForm,
    validateSingleField,
    clearErrors,
    clearFieldError
  }
}

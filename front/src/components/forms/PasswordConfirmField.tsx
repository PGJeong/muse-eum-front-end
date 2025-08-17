import React from 'react'

interface PasswordConfirmFieldProps {
  id: string
  name: string
  label: string
  placeholder: string
  value: string
  password: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  required?: boolean
  disabled?: boolean
  error?: string
}

const PasswordConfirmField: React.FC<PasswordConfirmFieldProps> = ({
  id,
  name,
  label,
  placeholder,
  value,
  password,
  onChange,
  required = false,
  disabled = false,
  error
}) => {
  // 비밀번호 일치 여부 확인
  const isPasswordMatch = password && value && password === value
  const isPasswordMismatch = password && value && password !== value
  const showMatchIndicator = password && value

  return (
    <div>
      <label htmlFor={id} className="block text-lg font-semibold text-gray-700 mb-2 text-left">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type="password"
          required={required}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`w-full px-4 py-3 border rounded-xl shadow-sm focus:outline-none focus:ring-2 transition-all duration-200 ${
            error
              ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
              : isPasswordMismatch
              ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
              : isPasswordMatch
              ? 'border-green-300 focus:ring-green-500 focus:border-green-500'
              : 'border-gray-300 focus:ring-[#F56386] focus:border-[#F56386]'
          } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          placeholder={placeholder}
        />
        {showMatchIndicator && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {isPasswordMatch ? (
              <div className="flex items-center text-green-600">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            ) : (
              <div className="flex items-center text-red-600">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
      {showMatchIndicator && !error && (
        <p className={`mt-1 text-sm ${isPasswordMatch ? 'text-green-600' : 'text-red-600'}`}>
          {isPasswordMatch ? '비밀번호가 일치합니다.' : '비밀번호가 일치하지 않습니다.'}
        </p>
      )}
    </div>
  )
}

export default PasswordConfirmField 

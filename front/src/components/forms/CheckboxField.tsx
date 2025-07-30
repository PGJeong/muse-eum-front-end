import React from 'react'

interface CheckboxFieldProps {
  id: string
  name: string
  label: string
  checked: boolean
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  required?: boolean
  disabled?: boolean
  error?: string
}

const CheckboxField: React.FC<CheckboxFieldProps> = ({
  id,
  name,
  label,
  checked,
  onChange,
  required = false,
  disabled = false,
  error
}) => {
  return (
    <div>
      <div className="flex items-center">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className={`h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded ${
            error ? 'border-red-300' : ''
          } ${disabled ? 'cursor-not-allowed' : ''}`}
        />
        <label htmlFor={id} className="ml-3 block text-lg text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

export default CheckboxField

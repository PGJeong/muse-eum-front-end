import React from 'react'

interface SubmitButtonProps {
  isLoading: boolean
  loadingText: string
  children: React.ReactNode
  className?: string
  disabled?: boolean
}

const SubmitButton: React.FC<SubmitButtonProps> = ({
  isLoading,
  loadingText,
  children,
  className = '',
  disabled = false
}) => {
  return (
    <button
      type="submit"
      disabled={isLoading || disabled}
      className={`group relative w-full flex justify-center py-4 px-8 text-lg font-semibold rounded-xl bg-[#ff97ba] text-white hover:bg-[#F56386] hover:text-white transition-all duration-300 shadow-lg hover:shadow-xl transform backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${className}`}
    >
      {isLoading ? loadingText : children}
    </button>
  )
}

export default SubmitButton

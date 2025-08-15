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
      className={`group relative w-full flex justify-center py-4 px-8 text-lg font-semibold rounded-xl bg-[#520542] text-white hover:bg-white/80 hover:text-[#520542] hover:border-2 hover:border-[#520542] transition-all duration-300 shadow-lg hover:shadow-xl transform backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${className}`}
    >
      {isLoading ? loadingText : children}
    </button>
  )
}

export default SubmitButton

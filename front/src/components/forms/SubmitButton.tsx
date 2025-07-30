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
      className={`group relative w-full flex justify-center py-4 px-6 border border-transparent text-lg font-semibold rounded-xl text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${className}`}
    >
      {isLoading ? loadingText : children}
    </button>
  )
}

export default SubmitButton

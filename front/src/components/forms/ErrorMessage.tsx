import React from 'react'

interface ErrorMessageProps {
  message: string | null
  className?: string
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  message, 
  className = '' 
}) => {
  if (!message) return null

  return (
    <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
      <p className="text-red-700 text-sm">{message}</p>
    </div>
  )
}

export default ErrorMessage

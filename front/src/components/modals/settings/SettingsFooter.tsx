import React from 'react'
import type { SettingsFooterProps } from '../../../types/settings.types'

const SettingsFooter: React.FC<SettingsFooterProps> = ({
  currentStep,
  isAgreed,
  onPrevious,
  onNext,
  onComplete,
}) => {
  const isNextDisabled = currentStep === 2 && !isAgreed
  const isLastStep = currentStep === 4

  const handleNextClick = () => {
    if (isLastStep) {
      onComplete()
    } else {
      onNext()
    }
  }

  return (
    <div className="border-t border-gray-200 p-6 bg-gray-50">
      <div className="flex justify-between">
        <button
          onClick={onPrevious}
          disabled={currentStep === 1}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            currentStep === 1
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          이전
        </button>

        <button
          onClick={handleNextClick}
          disabled={isNextDisabled}
          className={`px-8 py-3 rounded-lg font-medium transition-colors ${
            isNextDisabled
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-500 text-white hover:bg-blue-600 shadow-lg'
          }`}
        >
          {isLastStep ? '입장' : '다음'}
        </button>
      </div>
    </div>
  )
}

export default SettingsFooter

import React from 'react'
import { CheckCircle } from 'lucide-react'
import type {
  SettingsNavigationProps,
  SettingsStep,
} from '../../../types/settings.types'

const SettingsNavigation: React.FC<SettingsNavigationProps> = ({
  menuItems,
  currentStep,
  completedSteps,
  onStepClick,
}) => {
  return (
    <div className="w-80 bg-gradient-to-b from-gray-50 to-gray-100 p-6 border-r border-gray-200">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-2">초기 설정</h2>
        <p className="text-gray-600 text-sm">
          서비스 이용을 위한 설정을 진행해주세요
        </p>
      </div>

      <div className="space-y-3">
        {menuItems.map((item) => {
          const IconComponent = item.icon
          const isCompleted = completedSteps.has(item.id)
          const isCurrent = currentStep === item.id

          return (
            <div
              key={item.id}
              className={`relative p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                isCurrent
                  ? 'bg-blue-500 text-white shadow-lg transform scale-105'
                  : isCompleted
                    ? 'bg-green-50 text-green-800 border border-green-200'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
              onClick={() => onStepClick(item.id as SettingsStep)}
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full ${
                    isCurrent
                      ? 'bg-white bg-opacity-20'
                      : isCompleted
                        ? 'bg-green-100'
                        : 'bg-gray-100'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <IconComponent
                      className={`w-5 h-5 ${
                        isCurrent ? 'text-white' : 'text-gray-500'
                      }`}
                    />
                  )}
                </div>
                <div className="flex-1">
                  <div
                    className={`font-medium ${isCurrent ? 'text-white' : ''}`}
                  >
                    {item.title}
                  </div>
                  <div
                    className={`text-xs ${
                      isCurrent
                        ? 'text-white text-opacity-80'
                        : isCompleted
                          ? 'text-green-600'
                          : 'text-gray-500'
                    }`}
                  >
                    {item.description}
                  </div>
                </div>
              </div>

              {/* 진행 표시선 */}
              {item.id < 5 && (
                <div
                  className={`absolute left-8 top-full w-0.5 h-3 ${
                    isCompleted ? 'bg-green-300' : 'bg-gray-300'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* 진행률 표시 */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">진행률</span>
          <span className="text-sm text-gray-600">
            {Math.round((currentStep / 5) * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / 5) * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export default SettingsNavigation

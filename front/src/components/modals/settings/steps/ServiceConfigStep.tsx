import React from 'react'
import { Info } from 'lucide-react'
import type { StepComponentProps } from '../../../../types/settings.types'

const ServiceConfigStep: React.FC<StepComponentProps> = () => {
  return (
    <div className="space-y-6">
      <div className="bg-indigo-50 border-l-4 border-indigo-400 p-4 rounded-r-lg">
        <div className="flex items-center">
          <Info className="w-5 h-5 text-indigo-400 mr-3" />
          <h3 className="text-lg font-semibold text-indigo-800">서비스 설명</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <div className="bg-indigo-500 p-2 rounded-lg mr-3 flex items-center justify-center min-w-[32px] h-8">
              <span className="text-white font-bold text-sm">01</span>
            </div>
            <h4 className="font-semibold text-indigo-900">실시간 번역 자막</h4>
          </div>
          <p className="text-indigo-800 text-sm leading-relaxed">
            다국어 참가자들과 소통할 수 있도록 실시간으로 음성을 인식하여 여러
            언어로 자막을 제공합니다.
          </p>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <div className="bg-indigo-500 p-2 rounded-lg mr-3 flex items-center justify-center min-w-[32px] h-8">
              <span className="text-white font-bold text-sm">02</span>
            </div>
            <h4 className="font-semibold text-indigo-900">실시간 기념 사진</h4>
          </div>
          <p className="text-indigo-800 text-sm leading-relaxed">
            특별한 순간을 놓치지 않도록 실시간으로 기념사진을 촬영하고 즉시
            공유할 수 있습니다.
          </p>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <div className="bg-indigo-500 p-2 rounded-lg mr-3 flex items-center justify-center min-w-[32px] h-8">
              <span className="text-white font-bold text-sm">03</span>
            </div>
            <h4 className="font-semibold text-indigo-900">
              웃음 탐지 네컷사진
            </h4>
          </div>
          <p className="text-indigo-800 text-sm leading-relaxed">
            AI가 참가자들의 웃음을 자동으로 감지하여 가장 즐거운 순간을
            네컷사진으로 만들어 드립니다.
          </p>
        </div>
      </div>

      <div className="mt-8 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
        <div className="text-center">
          <h5 className="text-lg font-semibold text-indigo-900 mb-2">
            특별한 이벤트 경험을 제공합니다
          </h5>
          <p className="text-indigo-700 text-sm">
            AI 기술과 실시간 서비스를 통해 더욱 특별하고 즐거운 시간을 만들어
            보세요!
          </p>
        </div>
      </div>
    </div>
  )
}

export default ServiceConfigStep

import React from 'react'
import { Shield } from 'lucide-react'
import type { StepComponentProps } from '../../../../types/settings.types'

const VerificationStep: React.FC<StepComponentProps> = () => {
  const handleVerificationStart = () => {
    // 실제 본인인증 로직 구현
    console.log('본인인증 시작')
    alert('본인인증 기능은 추후 구현 예정입니다.')
  }

  return (
    <div className="space-y-6">
      <div className="bg-purple-50 border-l-4 border-purple-400 p-4 rounded-r-lg">
        <div className="flex items-center">
          <Shield className="w-5 h-5 text-purple-400 mr-3" />
          <h3 className="text-lg font-semibold text-purple-800">본인인증</h3>
        </div>
      </div>

      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
          <Shield className="w-12 h-12 text-purple-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          신원 확인이 필요합니다
        </h3>
        <p className="text-gray-600 mb-8">
          안전한 서비스 이용을 위해 본인인증을 진행해주세요.
        </p>
        <button
          onClick={handleVerificationStart}
          className="bg-purple-500 hover:bg-purple-600 text-white px-8 py-3 rounded-lg font-medium transition-colors"
        >
          본인인증 시작
        </button>
      </div>
    </div>
  )
}

export default VerificationStep

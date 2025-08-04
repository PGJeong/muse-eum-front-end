import React from 'react'
import { FileText, CheckCircle } from 'lucide-react'
import type { AgreementStepProps } from '../../../../types/settings.types'

const AgreementStep: React.FC<AgreementStepProps> = ({
  isAgreed,
  setIsAgreed,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
        <div className="flex items-center">
          <FileText className="w-5 h-5 text-green-400 mr-3" />
          <h3 className="text-lg font-semibold text-green-800">
            개인정보 처리 방침
          </h3>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <dt className="font-semibold text-green-900 mb-2 flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                개인정보를 제공받는 자
              </dt>
              <dd className="text-green-800 leading-relaxed">
                카카오 엔터테인먼트, 아라온어스 엔터테인먼트, 슈퍼트리
              </dd>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <dt className="font-semibold text-green-900 mb-2 flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                이용 목적
              </dt>
              <dd className="text-green-800 leading-relaxed">
                이벤트 행사 운영 및 관리
              </dd>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <dt className="font-semibold text-green-900 mb-2 flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                수집 항목
              </dt>
              <dd className="text-green-800 leading-relaxed">
                이름, 연락처, 생년월일, 카카오톡 ID
              </dd>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <dt className="font-semibold text-green-900 mb-2 flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                활용 기간
              </dt>
              <dd className="text-green-800 leading-relaxed">
                이벤트 종료 및 이용목적 달성 시까지
              </dd>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <label className="flex items-center space-x-3 cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                checked={isAgreed}
                onChange={(e) => setIsAgreed(e.target.checked)}
                className="sr-only"
              />
              <div
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  isAgreed ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                }`}
              >
                {isAgreed && <CheckCircle className="w-4 h-4 text-white" />}
              </div>
            </div>
            <span className="font-medium text-gray-900">
              (필수) 개인정보 처리 방침에 동의합니다.
            </span>
          </label>
        </div>
      </div>
    </div>
  )
}

export default AgreementStep

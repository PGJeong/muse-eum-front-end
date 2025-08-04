import React from 'react'
import { Settings, CheckCircle } from 'lucide-react'
import type { StepComponentProps } from '../../../../types/settings.types'

const ServiceConfigStep: React.FC<StepComponentProps> = () => {
  return (
    <div className="space-y-6">
      <div className="bg-indigo-50 border-l-4 border-indigo-400 p-4 rounded-r-lg">
        <div className="flex items-center">
          <Settings className="w-5 h-5 text-indigo-400 mr-3" />
          <h3 className="text-lg font-semibold text-indigo-800">서비스 설정</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">화질 설정</h4>
          <div className="space-y-2">
            {['고화질 (1080p)', '표준화질 (720p)', '절약모드 (480p)'].map(
              (quality, index) => (
                <label
                  key={index}
                  className="flex items-center space-x-3 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="quality"
                    defaultChecked={index === 0}
                    className="text-blue-500"
                  />
                  <span>{quality}</span>
                </label>
              ),
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">알림 설정</h4>
          <div className="space-y-3">
            {[
              { label: '입장 알림', desc: '순서가 되면 알려드립니다' },
              { label: '채팅 알림', desc: '새 메시지 알림을 받습니다' },
              { label: '시스템 알림', desc: '중요한 공지사항을 받습니다' },
            ].map((setting, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <div className="font-medium text-gray-900">
                    {setting.label}
                  </div>
                  <div className="text-sm text-gray-600">{setting.desc}</div>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="text-blue-500"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 p-6 bg-green-50 rounded-lg border border-green-200">
        <div className="flex items-center justify-center space-x-3">
          <CheckCircle className="w-6 h-6 text-green-500" />
          <span className="text-green-800 font-medium">
            모든 설정이 완료되었습니다!
          </span>
        </div>
      </div>
    </div>
  )
}

export default ServiceConfigStep

import React from 'react'
import { Video, VideoOff, Mic, MicOff } from 'lucide-react'
import type { DeviceTestStepProps } from '../../../../types/settings.types'

const DeviceTestStep: React.FC<DeviceTestStepProps> = ({
  micOn,
  camOn,
  setMicOn,
  setCamOn,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-r-lg">
        <div className="flex items-center">
          <Video className="w-5 h-5 text-orange-400 mr-3" />
          <h3 className="text-lg font-semibold text-orange-800">장비 테스트</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 카메라 프리뷰 */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">카메라 미리보기</h4>
          <div
            className="relative bg-gray-900 rounded-lg overflow-hidden"
            style={{ aspectRatio: '16/9' }}
          >
            {camOn ? (
              <div className="absolute inset-0 flex items-center justify-center text-white">
                <Video className="w-16 h-16 text-gray-400" />
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                <VideoOff className="w-16 h-16" />
              </div>
            )}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-black bg-opacity-50 rounded px-3 py-1 text-white text-sm">
                Fan CAM {camOn ? 'ON' : 'OFF'}
              </div>
            </div>
          </div>
        </div>

        {/* 컨트롤 패널 */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">장비 제어</h4>
          <div className="space-y-3">
            <button
              onClick={() => setMicOn(!micOn)}
              className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-colors ${
                micOn
                  ? 'border-green-200 bg-green-50 text-green-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              <div className="flex items-center space-x-3">
                {micOn ? (
                  <Mic className="w-5 h-5" />
                ) : (
                  <MicOff className="w-5 h-5" />
                )}
                <span className="font-medium">마이크</span>
              </div>
              <span className="text-sm font-medium">
                {micOn ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              onClick={() => setCamOn(!camOn)}
              className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-colors ${
                camOn
                  ? 'border-green-200 bg-green-50 text-green-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              <div className="flex items-center space-x-3">
                {camOn ? (
                  <Video className="w-5 h-5" />
                ) : (
                  <VideoOff className="w-5 h-5" />
                )}
                <span className="font-medium">카메라</span>
              </div>
              <span className="text-sm font-medium">
                {camOn ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          {/* 테스트 결과 */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h5 className="font-medium text-blue-900 mb-2">테스트 결과</h5>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span>마이크 상태</span>
                <span className={micOn ? 'text-green-600' : 'text-red-600'}>
                  {micOn ? '정상' : '비활성화'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>카메라 상태</span>
                <span className={camOn ? 'text-green-600' : 'text-red-600'}>
                  {camOn ? '정상' : '비활성화'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DeviceTestStep

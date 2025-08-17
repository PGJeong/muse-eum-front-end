import React from 'react'
import { Bell } from 'lucide-react'
import type { StepComponentProps } from '../../../../types/settings.types'

const NoticeStep: React.FC<StepComponentProps> = () => {
  // 하드코딩된 공지사항
  const notices = [
    '이벤트 시작 1시간 전부터 대기실에 입장해 주세요.',
    'VIDEO CALL은 순차적으로 진행되며, 본인 순서에 걸려온 영상 통화를 받습니다.',
    '영상 통화는 대기실에서 대기해야지만 연결이 가능합니다.',
    '영상 통화 연결 시 아티스트와 온라인 사인회를 진행합니다. 부적절한 내용 시 강제 종료될 수 있습니다.',
    '부여된 시간이 모두 소진되면 자동 종료됩니다.'
  ]

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
        <div className="flex items-center">
          <Bell className="w-5 h-5 text-blue-400 mr-3" />
          <h3 className="text-lg font-semibold text-blue-800">
            서비스 이용 안내
          </h3>
        </div>
      </div>

      {/* 공지사항 목록 */}
      <div className="space-y-4">
        {notices.map((notice, index) => (
          <div key={index} className="flex items-start space-x-3">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
            <p className="text-gray-700 leading-relaxed">{notice}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default NoticeStep

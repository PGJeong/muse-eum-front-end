import React, { useState, useEffect, useCallback } from 'react' // 🆕 useCallback 추가
import { Bell, AlertCircle, Loader2 } from 'lucide-react'
import { eventAPI } from '../../../../api/event' // 🆕 eventAPI import 추가
import type { StepComponentProps } from '../../../../types/settings.types'

const NoticeStep: React.FC<StepComponentProps> = ({ eventId }) => {
  const [notices, setNotices] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 공지사항을 줄바꿈으로 분리하는 함수
  const parseNotices = (noticeText: string): string[] => {
    return noticeText
      .split('\n')
      .map((notice) => notice.trim())
      .filter((notice) => notice.length > 0)
  }

  // 🔄 useCallback으로 loadNotices 함수 메모이제이션
  const loadNotices = useCallback(async () => {
    if (!eventId) {
      setError('이벤트 ID가 없습니다.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // 🆕 eventAPI 사용으로 변경 (fetch → eventAPI.getEventNotices)
      const data = await eventAPI.getEventNotices(eventId)

      if (data.isSuccess && data.result.notice) {
        const parsedNotices = parseNotices(data.result.notice)
        setNotices(parsedNotices)
      } else {
        // 기본 공지사항 사용
        setNotices([
          '공지사항이 없습니다.',
          '자세한 내용은 관리자에게 문의해주세요.',
        ])
      }
    } catch (err) {
      console.error('공지사항 로드 실패:', err)
      setError('공지사항을 불러오는데 실패했습니다.')

      // 에러 발생 시 기본 공지사항 표시
      setNotices([
        '본 서비스로 구현된 영상은 고화질 촬영을 위합니다.',
        '본 팬사인회는 영상 통화 (카카오톡 페이스톡)로 진행되는 온라인 팬사인회로 당첨자 분들은 반드시 영상 통화가 가능한 핸드폰을 미리 준비해 주시기 바랍니다.',
        '당첨자에 한하여 팬사인회 진행 영상 통화 및 사진이 필요한 개인 정보 (성함 / 핸드폰 연락처 및 카카오 ID)를 수집할 예정입니다.',
        '영상 통화는 정보를 제공해주신 핸드폰 연락처 및 카카오 ID로만 진행 가능하며, 영상 통화 시간은 당첨자 본들에게 모두 동일하게 적용됩니다.',
        '영상 통화 팬사인회 진행 시간은 오후 8시 부터 진행 예정이며 2번 이상 전화를 받지 않는 경우, 진행이 불가하오니 팬사인회 시간을 확인하시고 통화가 가능한 분들에 한해 응모해 주시기 바랍니다.',
        '당첨자 개인 정보는 해당 팬사인회 일벌 수령 이후 자동 폐기됩니다.',
      ])
    } finally {
      setLoading(false)
    }
  }, [eventId]) // 🔄 의존성 배열에 eventId만 포함

  // 🔄 useEffect 의존성 배열 수정
  useEffect(() => {
    loadNotices()
  }, [loadNotices])

  const handleRetry = () => {
    loadNotices()
  }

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

      {/* 로딩 상태 */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-500 mr-2" />
          <span className="text-gray-600">공지사항을 불러오는 중...</span>
        </div>
      )}

      {/* 에러 상태 */}
      {error && !loading && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-400 mr-3 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-800 font-medium">오류가 발생했습니다</p>
              <p className="text-red-700 text-sm mt-1">{error}</p>
              <button
                onClick={handleRetry}
                className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
              >
                다시 시도
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 공지사항 목록 */}
      {!loading && !error && (
        <div className="space-y-4">
          {notices.length > 0 ? (
            notices.map((notice, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-gray-700 leading-relaxed">{notice}</p>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">등록된 공지사항이 없습니다.</p>
            </div>
          )}
        </div>
      )}

      {/* 공지사항이 로드되었지만 에러가 있었던 경우 표시 */}
      {!loading && error && notices.length > 0 && (
        <div className="space-y-4">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-r-lg mb-4">
            <p className="text-yellow-800 text-sm">
              ⚠️ 서버 연결에 문제가 있어 기본 공지사항을 표시합니다.
            </p>
          </div>
          {notices.map((notice, index) => (
            <div key={index} className="flex items-start space-x-3">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-gray-700 leading-relaxed">{notice}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default NoticeStep

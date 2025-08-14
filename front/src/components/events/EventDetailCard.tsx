// src/components/events/EventDetailCard.tsx

import React from 'react'
import type { Event } from '@/types/event'

interface EventDetailCardProps {
  event: Event
  onJoinVideoCall: (eventId: number) => void
  onWriteScript?: (eventId: number) => void
  onSecondAction?: (eventId: number) => void
  onStartFanEntry?: (eventId: number) => void
  onEndWaitingRoom?: (eventId: number) => void
  onEndVideoSession?: (eventId: number) => void
  primaryActionText?: string
  secondActionText?: string
  isManager?: boolean
}

const EventDetailCard: React.FC<EventDetailCardProps> = ({
  event,
  onJoinVideoCall,
  onWriteScript,
  onSecondAction,
  onStartFanEntry,
  onEndWaitingRoom,
  onEndVideoSession,
  primaryActionText,
  secondActionText = '대본 작성하기',
  isManager = false,
}) => {
  // event가 없는 경우 방어 처리
  if (!event) {
    return (
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-4">
        <div className="text-center py-8 text-gray-500">
          이벤트 정보를 불러올 수 없습니다.
        </div>
      </div>
    )
  }

  // 디버깅을 위한 콘솔 로그
  console.log('EventDetailCard props:', {
    secondActionText,
    isManager,
    hasOnSecondAction: !!onSecondAction,
    hasOnWriteScript: !!onWriteScript,
    hasOnStartFanEntry: !!onStartFanEntry,
  })

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ONGOING':
        return 'bg-red-100 text-red-800 border-red-300'
      case 'WAITING':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'ENDED':
        return 'bg-gray-100 text-gray-800 border-gray-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'WAITING':
        return '예정'
      case 'ONGOING':
        return 'ONGOING'
      case 'ENDED':
        return '완료'
      default:
        return status
    }
  }

  const getPrimaryActionText = () => {
    if (primaryActionText) return primaryActionText

    if (isManager) {
      return event.status === 'ONGOING'
        ? '영통팬싸 세션 생성하기'
        : event.status === 'ENDED'
          ? '종료된 이벤트'
          : '영통팬싸 세션 생성하기'
    } else {
      return event.status === 'ONGOING'
        ? '영상통화 입장하기'
        : event.status === 'ENDED'
          ? '종료된 이벤트'
          : '영상통화 대기하기'
    }
  }

  const getFanEntryButtonText = () => {
    return '팬 입장 시작'
  }

  const canStartFanEntry = () => {
    return ['WAITING', 'ONGOING'].includes(event.status)
  }

  const handleSecondAction = () => {
    console.log('=== EventDetailCard 디버깅 ===')
    console.log('handleSecondAction 클릭됨')
    console.log('event 객체:', event)
    console.log('event.id:', event.id)
    console.log('event.id 타입:', typeof event.id)

    if (onSecondAction) {
      console.log('onSecondAction 호출됨, eventId:', event.id)
      onSecondAction(event.id)
    } else if (onWriteScript) {
      console.log('onWriteScript 호출됨, eventId:', event.id)
      onWriteScript(event.id)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-4">
      <div className="flex flex-col md:flex-row gap-6">
        {/* 왼쪽: 이벤트 이미지 */}
        <div className="flex-shrink-0">
          <div className="w-48 h-48 bg-gray-200 rounded-lg overflow-hidden">
            {event.imageUrl ? (
              <img
                src={event.imageUrl}
                alt={event.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                <svg
                  className="w-16 h-16"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* 오른쪽: 이벤트 정보 및 버튼들 */}
        <div className="flex-1 flex flex-col justify-between">
          {/* 이벤트 정보 */}
          <div className="mb-6">
            <div className="flex items-start justify-between mb-2">
              <h2 className="text-xl font-bold text-gray-900 leading-tight">
                {event.name}
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                  event.status,
                )}`}
              >
                {getStatusText(event.status)}
              </span>
            </div>

            {/* 날짜 */}
            <p className="text-gray-500 text-base">
              {formatDate(event.startAt)}
            </p>
          </div>

          {/* 액션 버튼들 */}
          <div className="space-y-3">
            {/* 매니저용 레이아웃 */}
            {isManager && onStartFanEntry ? (
              <>
                {/* 보조 버튼들 (가로 배치) */}
                <div className="grid grid-cols-2 gap-3">
                  {/* 대기실 생성 버튼 */}
                  <button
                    onClick={handleSecondAction}
                    disabled={event.status === 'ENDED'}
                    className={`py-3 px-4 rounded-lg font-medium border transition-colors ${
                      event.status === 'ENDED'
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {secondActionText}
                  </button>

                  {/* 영상통화 세션 버튼 */}
                  <button
                    onClick={() => onJoinVideoCall(event.id)}
                    disabled={event.status === 'ENDED'}
                    className={`py-3 px-4 rounded-lg font-medium border transition-colors ${
                      event.status === 'ENDED'
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                        : 'border-blue-300 text-blue-700 hover:bg-blue-50'
                    }`}
                  >
                    {getPrimaryActionText()}
                  </button>
                </div>

                {/* 팬 입장 시작 버튼 (주요 버튼) */}
                <button
                  onClick={() => onStartFanEntry(event.id)}
                  disabled={!canStartFanEntry()}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                    !canStartFanEntry()
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : event.status === 'ONGOING'
                        ? 'bg-green-500 text-white hover:bg-green-600'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {getFanEntryButtonText()}
                </button>

                {/* 세션 종료 버튼들 (가로 배치) */}
                <div className="grid grid-cols-2 gap-3">
                  {/* 대기실 세션 종료 버튼 */}
                  <button
                    onClick={() => onEndWaitingRoom && onEndWaitingRoom(event.id)}
                    disabled={event.status === 'ENDED' || !onEndWaitingRoom}
                    className={`py-3 px-4 rounded-lg font-medium border transition-colors ${
                      event.status === 'ENDED' || !onEndWaitingRoom
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                        : 'border-red-300 text-red-700 hover:bg-red-50'
                    }`}
                  >
                    대기실 세션 종료하기
                  </button>

                  {/* 영통팬싸 세션 종료 버튼 */}
                  <button
                    onClick={() => onEndVideoSession && onEndVideoSession(event.id)}
                    disabled={event.status === 'ENDED' || !onEndVideoSession}
                    className={`py-3 px-4 rounded-lg font-medium border transition-colors ${
                      event.status === 'ENDED' || !onEndVideoSession
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                        : 'border-red-300 text-red-700 hover:bg-red-50'
                    }`}
                  >
                    영통팬싸 세션 종료하기
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* 일반 사용자용 레이아웃 (기존) */}
                {/* 영상통화 관련 버튼 */}
                <button
                  onClick={() => onJoinVideoCall(event.id)}
                  disabled={event.status === 'ENDED'}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                    event.status === 'ENDED'
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : event.status === 'ONGOING'
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {getPrimaryActionText()}
                </button>

                {/* 두 번째 액션 버튼 */}
                <button
                  onClick={handleSecondAction}
                  disabled={event.status === 'ENDED'}
                  className={`w-full py-3 px-4 rounded-lg font-medium border transition-colors ${
                    event.status === 'ENDED'
                      ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {secondActionText}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default EventDetailCard

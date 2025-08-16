// src/components/events/EventDetailCard.tsx

import React from 'react'
import { useNavigate } from 'react-router-dom'
import type { Event } from '@/types/event'
import { isArtist } from '@/utils/auth'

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
  const navigate = useNavigate()
  
  // 상세 페이지로 이동
  const handleNavigateToDetail = () => {
    navigate(`/events/${event.id}`)
  }
  // event가 없는 경우 방어 처리
  if (!event) {
    return (
      <div className="bg-transparent rounded-lg mb-6 transition-all duration-300 group">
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
        return 'bg-red-100 text-red-800 border-red-200'
      case 'WAITING':
        return 'bg-[#ffd1e1] text-[#F56386] border-[#F56386]'
      case 'ENDED':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'WAITING':
        return '예정'
      case 'ONGOING':
        return '진행 중'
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
    <div className="bg-transparent rounded-lg mb-6 transition-all duration-300 group">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 왼쪽: 이벤트 이미지 */}
        <div className="flex-shrink-0">
          <div 
            className="w-full lg:w-64 aspect-[4/5] bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg overflow-hidden transition-colors cursor-pointer"
            onClick={handleNavigateToDetail}
          >
            {event.imageUrl ? (
              <img
                src={event.imageUrl}
                alt={event.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 group-hover:text-gray-500 transition-colors">
                <svg
                  className="w-20 h-20"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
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
          <div className="mb-8">
            <div className="flex items-start justify-between mb-4">
              <h2 
                className="text-2xl font-bold text-gray-900 leading-tight group-hover:text-[#F56386] transition-colors cursor-pointer hover:underline"
                onClick={handleNavigateToDetail}
              >
                {event.name}
              </h2>
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(
                  event.status,
                )}`}
              >
                {getStatusText(event.status)}
              </span>
            </div>

            {/* 날짜 */}
            <div className="flex items-center space-x-2 mb-6">
              <svg className="w-5 h-5 text-[#F56386]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-gray-600 text-lg font-medium">
                {formatDate(event.startAt)}
              </p>
            </div>

            {/* 이벤트 설명 또는 추가 정보 */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-4 border border-purple-100">
              <p className="text-gray-700 text-sm leading-relaxed">
                {event.status === 'WAITING' && ' 곧 시작될 이벤트에 참여해 잊을 수 없는 추억을 만들어 보세요!'}
                {event.status === 'ONGOING' && ' 지금 바로 참여해 실시간으로 아티스트와 소통해 보세요!'}
                {event.status === 'ENDED' && ' 완료된 이벤트입니다. 다음에 꼭 만나요!'}
              </p>
            </div>
          </div>

          {/* 액션 버튼들 */}
          <div className="space-y-4">
            {/* 매니저용 레이아웃 */}
            {isManager && onStartFanEntry ? (
              <>
                {/* 보조 버튼들 (가로 배치) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 대기실 생성 버튼 */}
                  <button
                    onClick={handleSecondAction}
                    disabled={event.status === 'ENDED'}
                    className={`py-3 px-6 rounded-lg font-medium border transition-all duration-200 ${
                      event.status === 'ENDED'
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 hover:shadow-sm'
                    }`}
                  >
                    {secondActionText}
                  </button>

                  {/* 영상통화 세션 버튼 */}
                  <button
                    onClick={() => onJoinVideoCall(event.id)}
                    disabled={event.status === 'ENDED'}
                    className={`py-3 px-6 rounded-lg font-medium border transition-all duration-200 ${
                      event.status === 'ENDED'
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                        : 'border-purple-300 text-purple-700 hover:bg-purple-50 hover:border-purple-400 hover:shadow-sm'
                    }`}
                  >
                    {getPrimaryActionText()}
                  </button>
                </div>

                {/* 팬 입장 시작 버튼 (주요 버튼) */}
                <button
                  onClick={() => onStartFanEntry(event.id)}
                  disabled={!canStartFanEntry()}
                  className={`w-full py-4 px-6 rounded-lg font-medium transition-all duration-200 ${
                    !canStartFanEntry()
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : event.status === 'ONGOING'
                        ? 'bg-green-600 text-white hover:bg-green-700 hover:shadow-lg transform hover:-translate-y-0.5'
                        : 'bg-purple-600 text-white hover:bg-purple-700 hover:shadow-lg transform hover:-translate-y-0.5'
                  }`}
                >
                  {getFanEntryButtonText()}
                </button>

                {/* 세션 종료 버튼들 (가로 배치) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 대기실 세션 종료 버튼 */}
                  <button
                    onClick={() => onEndWaitingRoom && onEndWaitingRoom(event.id)}
                    disabled={event.status === 'ENDED' || !onEndWaitingRoom}
                    className={`py-3 px-6 rounded-lg font-medium border transition-all duration-200 ${
                      event.status === 'ENDED' || !onEndWaitingRoom
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                        : 'border-red-300 text-red-700 hover:bg-red-50 hover:border-red-400 hover:shadow-sm'
                    }`}
                  >
                    대기실 세션 종료하기
                  </button>

                  {/* 영통팬싸 세션 종료 버튼 */}
                  <button
                    onClick={() => onEndVideoSession && onEndVideoSession(event.id)}
                    disabled={event.status === 'ENDED' || !onEndVideoSession}
                    className={`py-3 px-6 rounded-lg font-medium border transition-all duration-200 ${
                      event.status === 'ENDED' || !onEndVideoSession
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                        : 'border-red-300 text-red-700 hover:bg-red-50 hover:border-red-400 hover:shadow-sm'
                    }`}
                  >
                    영통팬싸 세션 종료하기
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* 일반 사용자용 레이아웃 (팬/아티스트 관점) */}
                
                {/* 대본 작성하기 버튼 - 팬일 때만 표시 */}
                {!isArtist() && (
                  <button
                    onClick={handleSecondAction}
                    disabled={event.status === 'ENDED'}
                    className={`w-full py-3 px-6 rounded-lg font-medium border transition-all duration-200 ${
                      event.status === 'ENDED'
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                        : 'border-purple-300 text-purple-700 hover:bg-purple-50 hover:border-purple-400 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>{secondActionText}</span>
                    </div>
                  </button>
                )}

                {/* 영상통화/대기실 입장 버튼 */}
                <button
                  onClick={() => onJoinVideoCall(event.id)}
                  disabled={event.status === 'ENDED'}
                  className={`w-full py-4 px-6 rounded-lg font-medium transition-all duration-200 ${
                    event.status === 'ENDED'
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : event.status === 'ONGOING'
                        ? 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 hover:shadow-lg transform hover:-translate-y-0.5'
                        : 'bg-gradient-to-r from-[#F56386] to-[#F56386] text-white hover:from-[#e54b6b] hover:to-[#e54b6b] hover:shadow-lg transform hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-2">
                    {event.status === 'ONGOING' ? (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        <span>지금 바로 입장하기</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{isArtist() ? '영통팬싸 입장하기' : '대기실 입장하기'}</span>
                      </>
                    )}
                  </div>
                </button>

                {/* 두 번째 액션 버튼 */}
                <button
                  onClick={handleSecondAction}
                  disabled={event.status === 'ENDED'}
                  className={`w-full py-3 px-6 rounded-lg font-medium border transition-all duration-200 ${
                    event.status === 'ENDED'
                      ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                      : 'border-[#F56386] text-[#F56386] hover:bg-[#feedf2] hover:border-[#F56386] hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <span>{secondActionText}</span>
                  </div>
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
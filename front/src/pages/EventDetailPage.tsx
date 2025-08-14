import { useParams } from 'react-router-dom'
import { useState, useEffect, useCallback } from 'react'
import { eventAPI } from '../api/event'
import type { Event } from '../types/event'

// 이벤트 참여 아티스트 타입 (페이지 로컬 정의)
interface EventParticipant {
  artistUuid: string
  artistName: string
  profileImageUrl?: string
  order: number
}

const EventDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 참여 아티스트 상태
  const [participants, setParticipants] = useState<EventParticipant[]>([])
  const [participantsLoading, setParticipantsLoading] = useState<boolean>(false)
  const [participantsError, setParticipantsError] = useState<string | null>(null)

  const fetchEvent = useCallback(async () => {
    if (!id) {
      setError('이벤트 ID가 없습니다.')
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      const response = await eventAPI.getEvent(id)

      // 디버깅용 로그
      console.log('Full API response:', response)
      console.log('response.result:', response.result)

      // response.result.event 대신 response.result 사용
      setEvent(response.result)
    } catch (err) {
      console.error('이벤트 상세 정보 로드 실패:', err)
      setError('이벤트 정보를 불러오는데 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }, [id])

  const fetchParticipants = useCallback(async () => {
    if (!id) return
    try {
      setParticipantsLoading(true)
      setParticipantsError(null)
      const res = await eventAPI.getEventArtists(id)
      const list = Array.isArray(res.result) ? res.result : []
      // order 기준 정렬
      const sorted = [...list].sort((a, b) => a.order - b.order)
      setParticipants(sorted)
    } catch (err) {
      console.error('참여 아티스트 목록 로드 실패:', err)
      setParticipantsError('참여 아티스트 목록을 불러오지 못했습니다.')
    } finally {
      setParticipantsLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchEvent()
    fetchParticipants()
  }, [fetchEvent, fetchParticipants])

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'WAITING':
        return 'bg-blue-500'
      case 'ONGOING':
        return 'bg-red-500'
      case 'ENDED':
        return 'bg-gray-500'
      default:
        return 'bg-gray-500'
    }
  }

  // 날짜 포맷팅 함수
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    if (isNaN(date.getTime())) {
      return dateString
    }
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const handleRetry = () => {
    fetchEvent()
    fetchParticipants()
  }

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget
    target.src =
      'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgdmlld0JveD0iMCAwIDgwMCA2MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI4MDAiIGhlaWdodD0iNjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0zMjAgMzAwQzMyMCAyNzguMTc5IDMzNy4xNzkgMjYxIDM1OSAyNjFDMzgwLjgyMSAyNjEgMzk4IDI3OC4xNzkgMzk4IDMwMEMzOTggMzIxLjgyMSAzODAuODIxIDMzOSAzNTkgMzM5QzMzNy4xNzkgMzM5IDMyMCAzMjEuODIxIDMyMCAzMDBaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0zNTkgNDgwQzM4MC44MjEgNDgwIDM5OCA0OTguMTc5IDM5OCA1MjBDMzk4IDU0MS44MjEgMzgwLjgyMSA1NTkgMzU5IDU1OUMzMzcuMTc5IDU1OSAzMjAgNTQxLjgyMSAzMjAgNTIwQzMyMCA0OTguMTc5IDMzNy4xNzkgNDgwIDM1OSA0ODBaIiBmaWxsPSIjOUI5QkEwIi8+Cjwvc3ZnPgo='
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 로딩 스켈레톤 */}
          <div className="animate-pulse">
            <div className="w-full h-96 bg-gray-300 rounded-lg mb-8"></div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="h-8 bg-gray-300 rounded w-1/2"></div>
                <div className="h-8 bg-gray-300 rounded w-20"></div>
              </div>
              <div className="mb-6">
                <div className="h-6 bg-gray-300 rounded w-1/4 mb-4"></div>
              </div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-300 rounded"></div>
                <div className="h-4 bg-gray-300 rounded"></div>
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="mb-4">
            <svg
              className="w-16 h-16 mx-auto text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            오류가 발생했습니다
          </h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleRetry}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            다시 시도
          </button>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="mb-4">
            <svg
              className="w-16 h-16 mx-auto text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.02-5.324-2.709"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            이벤트를 찾을 수 없습니다
          </h1>
          <p className="text-gray-600 mb-6">
            요청하신 이벤트가 존재하지 않거나 삭제되었을 수 있습니다.
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            돌아가기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 pt-nav">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 이벤트 이미지 */}
          <div className="w-full mb-8">
            <img
              src={event.imageUrl || ''}
              alt={event.name}
              className="w-full h-96 object-cover rounded-lg"
              onError={handleImageError}
            />
          </div>

          {/* 이벤트 정보 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold text-gray-800">{event.name}</h1>
              <span
                className={`px-4 py-2 text-white rounded-full text-sm font-medium ${getStatusColor(event.status)}`}
              >
                {getStatusText(event.status)}
              </span>
            </div>

          <div className="mb-6">
            <div className="flex items-center text-gray-600 mb-2">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="text-lg">{formatDate(event.startAt)}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2M7 8H5a2 2 0 00-2 2v6a2 2 0 002 2h2"
                />
              </svg>
              <span className="text-lg">{formatDate(event.endAt)}</span>
            </div>
          </div>

          {/* 이벤트 설명 */}
          {event.description && (
            <div className="prose max-w-none mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">
                이벤트 소개
              </h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {event.description}
              </p>
            </div>
          )}

          {/* 참여 아티스트 섹션 */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              참여 아티스트
            </h3>
            {participantsLoading ? (
              <div className="text-gray-500">참여 아티스트를 불러오는 중...</div>
            ) : participantsError ? (
              <div className="text-red-600">{participantsError}</div>
            ) : participants.length === 0 ? (
              <div className="text-gray-500">등록된 참여 아티스트가 없습니다.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {participants.map((artist) => (
                  <div
                    key={artist.artistUuid}
                    className="flex items-center gap-3 p-3 border rounded-lg bg-gray-50"
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                      {artist.profileImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={artist.profileImageUrl}
                          alt={artist.artistName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            ;(e.currentTarget as HTMLImageElement).style.display = 'none'
                          }}
                        />
                      ) : (
                        <svg className="w-6 h-6 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{artist.artistName}</div>
                      <div className="text-xs text-gray-500">순서 {artist.order}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

            {/* 추가 정보 섹션 */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                이벤트 정보
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">시작 시간</h4>
                  <p className="text-gray-600">{formatDate(event.startAt)}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">종료 시간</h4>
                  <p className="text-gray-600">{formatDate(event.endAt)}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">상태</h4>
                  <p className="text-gray-600">{getStatusText(event.status)}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">이벤트 ID</h4>
                  <p className="text-gray-600">{event.id}</p>
                </div>
              </div>
            </div>

            {/* 돌아가기 버튼 */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={() => window.history.back()}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                목록으로 돌아가기
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EventDetailPage

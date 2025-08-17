import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect, useCallback } from 'react'
import { eventAPI } from '../api/event'
import type { Event } from '../types/event'
import { useAuthStore } from '../store/useAuthStore'

// 이벤트 참여 아티스트 타입 (페이지 로컬 정의)
interface EventParticipant {
  artistUuid: string
  artistName: string
  profileImageUrl?: string
  order: number
}

const EventDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'info' | 'artists'>('info')
  const [imageAspectRatio, setImageAspectRatio] = useState<number>(1)

  // 참여 아티스트 상태
  const [participants, setParticipants] = useState<EventParticipant[]>([])
  const [participantsLoading, setParticipantsLoading] = useState<boolean>(false)
  const [participantsError, setParticipantsError] = useState<string | null>(
    null,
  )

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
      case 'ONGOING':
        return 'bg-amber-100 text-amber-800 border-amber-200'
      case 'WAITING':
        return 'bg-amber-200 text-amber-800 border-amber-300'
      case 'ENDED':
        return 'bg-amber-50 text-amber-700 border-amber-100'
      default:
        return 'bg-amber-50 text-amber-700 border-amber-100'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return dateString
    
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    
    return `${year}-${month}-${day} ${hours}:${minutes}`
  }

  const handleRetry = () => {
    fetchEvent()
    fetchParticipants()
  }

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget
    const aspectRatio = img.naturalWidth / img.naturalHeight
    setImageAspectRatio(aspectRatio)
  }

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget
    target.src =
      'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgdmlld0JveD0iMCAwIDgwMCA2MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI4MDAiIGhlaWdodD0iNjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0zMjAgMzAwQzMyMCAyNzguMTc5IDMzNy4xNzkgMjYxIDM1OSAyNjFDMzgwLjgyMSAyNjEgMzk4IDI3OC4xNzkgMzk4IDMwMEMzOTggMzIxLjgyMSAzODAuODIxIDMzOSAzNTkgMzM5QzMzNy4xNzkgMzM5IDMyMCAzMjEuODIxIDMyMCAzMDBaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0zNTkgNDgwQzM4MC44MjEgNDgwIDM5OCA0OTguMTc5IDM5OCA1MjBDMzk4IDU0MS44MjEgMzgwLjgyMSA1NTkgMzU5IDU1OUMzMzcuMTc5IDU1OSAzMjAgNTQxLjgyMSAzMjAgNTIwQzMyMCA0OTguMTc5IDMzNy4xNzkgNDgwIDM1OSA0ODBaIiBmaWxsPSIjOUI5QkEwIi8+Cjwvc3ZnPgo='
    setImageAspectRatio(4 / 3) // 기본 비율 설정
  }

  const handleEventJoin = () => {
    if (!isAuthenticated) {
      navigate('/login')
    } else if (user?.userType === 'manager') {
      navigate('/manager/events')
    } else {
      navigate('/enter')
    }
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-[#fefdf9] to-[#fffad0]">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-orange-300 border-t-orange-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-[#fefdf9] to-[#fffad0]">
        <div className="text-center">
          <svg
            className="w-12 h-12 mx-auto text-red-500 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h1 className="text-xl font-bold text-gray-800 mb-2">
            오류가 발생했습니다
          </h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={handleRetry}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            다시 시도
          </button>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-[#fffee6] to-[#fffad0]">
        <div className="text-center">
          <svg
            className="w-12 h-12 mx-auto text-gray-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.02-5.324-2.709"
            />
          </svg>
          <h1 className="text-xl font-bold text-gray-800 mb-2">
            이벤트를 찾을 수 없습니다
          </h1>
          <p className="text-gray-600 mb-4">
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
    <div className="min-h-screen bg-gradient-to-br from-[#fefdf9] to-[#fffad0] pt-nav pb-8">
      <div className="flex items-center justify-center min-h-[calc(100vh-75px)] p-8">
        <div className="max-w-5xl w-full relative">
          {/* 겹침 레이아웃 컨테이너 */}
          <div className="relative flex items-start">
            {/* 왼쪽: 이벤트 이미지 - 겹침 효과 */}
            <div className="relative z-20 flex-shrink-0 mt-16">
              <div
                className="rounded-3xl overflow-hidden shadow-2xl"
                style={{
                  width: '384px',
                  height: `${384 / imageAspectRatio}px`,
                  maxHeight: '500px',
                  minHeight: '300px',
                }}
              >
                <img
                  src={event.imageUrl || ''}
                  alt={event.name}
                  className="w-full h-full object-cover"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                />
              </div>
            </div>

            {/* 오른쪽: 이벤트 정보 - 이미지 뒤쪽으로 겹침 */}
            <div className="relative z-10 -ml-32 bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-8 flex-1 min-h-96">
              {/* 헤더 */}
              <div className="ml-32 mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2 text-left">
                      {event.name}
                    </h1>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-medium border whitespace-nowrap ${getStatusColor(event.status)}`}
                  >
                    {getStatusText(event.status)}
                  </span>
                </div>

                {/* 설명 */}
                {event.description && (
                  <p className="text-gray-600 leading-relaxed mb-6 line-clamp-3 text-left">
                    {event.description}
                  </p>
                )}

                {/* 탭 */}
                <div className="flex mb-6 w-full">
                  <button
                    onClick={() => setActiveTab('info')}
                    className={`flex-1 px-6 py-3 text-sm font-medium rounded-l-xl border transition-colors ${
                      activeTab === 'info'
                        ? 'bg-amber-200 text-amber-800 border-amber-300'
                        : 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100'
                    }`}
                  >
                    이벤트 정보
                  </button>
                  <button
                    onClick={() => setActiveTab('artists')}
                    className={`flex-1 px-6 py-3 text-sm font-medium rounded-r-xl border-t border-r border-b transition-colors ${
                      activeTab === 'artists'
                        ? 'bg-amber-200 text-amber-800 border-amber-300'
                        : 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100'
                    }`}
                  >
                    참여 아티스트
                  </button>
                </div>

                {/* 탭 컨텐츠 */}
                <div>
                  {activeTab === 'info' ? (
                    <div className="space-y-4">
                      {/* 기본 정보 */}
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-orange-50 p-4 rounded-xl">
                          <h4 className="font-medium text-gray-800 text-sm mb-1">
                            시작 시간
                          </h4>
                          <p className="text-gray-600 text-sm">
                            {formatDate(event.startAt)}
                          </p>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-xl">
                          <h4 className="font-medium text-gray-800 text-sm mb-1">
                            종료 시간
                          </h4>
                          <p className="text-gray-600 text-sm">
                            {formatDate(event.endAt)}
                          </p>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-xl">
                          <h4 className="font-medium text-gray-800 text-sm mb-1">
                            참여 아티스트 수
                          </h4>
                          <p className="text-gray-600 text-sm">
                            {participants.length}명
                          </p>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-xl">
                          <h4 className="font-medium text-gray-800 text-sm mb-1">
                            상태
                          </h4>
                          <p className="text-gray-600 text-sm">
                            {getStatusText(event.status)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      {participantsLoading ? (
                        <div className="text-gray-500 text-sm">
                          참여 아티스트를 불러오는 중...
                        </div>
                      ) : participantsError ? (
                        <div className="text-red-600 text-sm">
                          {participantsError}
                        </div>
                      ) : participants.length === 0 ? (
                        <div className="text-gray-500 text-sm">
                          등록된 참여 아티스트가 없습니다.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {participants.map((artist) => (
                            <div
                              key={artist.artistUuid}
                              className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl"
                            >
                              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0">
                                {artist.profileImageUrl ? (
                                  <img
                                    src={artist.profileImageUrl}
                                    alt={artist.artistName}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      ;(
                                        e.currentTarget as HTMLImageElement
                                      ).style.display = 'none'
                                    }}
                                  />
                                ) : (
                                  <svg
                                    className="w-5 h-5 text-gray-400"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                      d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                  </svg>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-gray-900 truncate">
                                  {artist.artistName}
                                </div>
                                <div className="text-xs text-gray-500">
                                  순서 {artist.order}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 하단 액션 버튼 */}
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={handleEventJoin}
                    className="flex-1 bg-amber-200 text-amber-800 py-3 px-6 rounded-xl font-medium hover:bg-amber-300 transition-colors"
                  >
                    이벤트 참여하기
                  </button>
                  <button
                    onClick={() => window.history.back()}
                    className="px-6 py-3 bg-amber-50 text-amber-700 border border-amber-100 rounded-xl font-medium hover:bg-amber-100 transition-colors"
                  >
                    돌아가기
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EventDetailPage

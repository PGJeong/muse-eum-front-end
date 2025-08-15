import type { Event } from '../../types/event'

interface EventParticipant {
  artistUuid: string
  artistName: string
  profileImageUrl?: string
  order: number
}

interface EventDetailTabsProps {
  event: Event
  participants: EventParticipant[]
  participantsLoading: boolean
  participantsError: string | null
  activeTab: 'info' | 'artists'
  onTabChange: (tab: 'info' | 'artists') => void
  getStatusText: (status: string) => string
  formatDate: (dateString: string) => string
}

const EventDetailTabs = ({
  event,
  participants,
  participantsLoading,
  participantsError,
  activeTab,
  onTabChange,
  getStatusText,
  formatDate
}: EventDetailTabsProps) => {
  return (
    <div>
      {/* 탭 버튼 */}
      <div className="flex mb-6">
        <button
          onClick={() => onTabChange('info')}
          className={`px-6 py-3 text-sm font-medium rounded-l-xl border transition-colors ${
            activeTab === 'info'
              ? 'bg-gray-800 text-white border-gray-800'
              : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
          }`}
        >
          이벤트 정보
        </button>
        <button
          onClick={() => onTabChange('artists')}
          className={`px-6 py-3 text-sm font-medium rounded-r-xl border-t border-r border-b transition-colors ${
            activeTab === 'artists'
              ? 'bg-gray-800 text-white border-gray-800'
              : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
          }`}
        >
          참여 아티스트
        </button>
      </div>

      {/* 탭 컨텐츠 */}
      <div className="h-40 overflow-y-auto">
        {activeTab === 'info' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-orange-50 p-4 rounded-xl">
                <h4 className="font-medium text-gray-800 text-sm mb-1">상태</h4>
                <p className="text-gray-600 text-sm">{getStatusText(event.status)}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-xl">
                <h4 className="font-medium text-gray-800 text-sm mb-1">종료 시간</h4>
                <p className="text-gray-600 text-sm">{formatDate(event.endAt)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {participantsLoading ? (
              <div className="text-gray-500 text-sm">참여 아티스트를 불러오는 중...</div>
            ) : participantsError ? (
              <div className="text-red-600 text-sm">{participantsError}</div>
            ) : participants.length === 0 ? (
              <div className="text-gray-500 text-sm">등록된 참여 아티스트가 없습니다.</div>
            ) : (
              <div className="space-y-3">
                {participants.map((artist) => (
                  <div key={artist.artistUuid} className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0">
                      {artist.profileImageUrl ? (
                        <img
                          src={artist.profileImageUrl}
                          alt={artist.artistName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none'
                          }}
                        />
                      ) : (
                        <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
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
        )}
      </div>
    </div>
  )
}

export default EventDetailTabs
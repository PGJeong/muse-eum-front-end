interface EventDetailInfoProps {
  startAt: string
  participantsCount: number
  formatDate: (dateString: string) => string
}

const EventDetailInfo = ({ startAt, participantsCount, formatDate }: EventDetailInfoProps) => {
  return (
    <div className="flex items-center gap-6 mb-6">
      <div className="flex items-center text-gray-600">
        <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span>시작: {formatDate(startAt)}</span>
      </div>
      <div className="flex items-center text-gray-600">
        <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
        <span>{participantsCount}명 참여</span>
      </div>
    </div>
  )
}

export default EventDetailInfo
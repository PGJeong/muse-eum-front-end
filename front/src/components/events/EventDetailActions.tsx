interface EventDetailActionsProps {
  onJoin?: () => void
  onBack?: () => void
}

const EventDetailActions = ({ onJoin, onBack }: EventDetailActionsProps) => {
  const handleBack = () => {
    if (onBack) {
      onBack()
    } else {
      window.history.back()
    }
  }

  return (
    <div className="flex gap-3 mt-6">
      <button 
        onClick={onJoin}
        className="flex-1 bg-gray-800 text-white py-3 px-6 rounded-xl font-medium hover:bg-gray-900 transition-colors"
      >
        이벤트 참여하기
      </button>
      <button
        onClick={handleBack}
        className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
      >
        돌아가기
      </button>
    </div>
  )
}

export default EventDetailActions
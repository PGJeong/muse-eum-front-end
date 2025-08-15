interface EventDetailHeaderProps {
  eventName: string
  status: string
  description?: string
  getStatusText: (status: string) => string
  getStatusColor: (status: string) => string
}

const EventDetailHeader = ({ 
  eventName, 
  status, 
  description, 
  getStatusText, 
  getStatusColor 
}: EventDetailHeaderProps) => {
  return (
    <div className="mb-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">{eventName}</h1>
        </div>
        <span className={`px-4 py-2 text-white rounded-full text-sm font-medium ${getStatusColor(status)}`}>
          {getStatusText(status)}
        </span>
      </div>

      {description && (
        <p className="text-gray-600 leading-relaxed mb-6 line-clamp-3 text-left">
          {description}
        </p>
      )}
    </div>
  )
}

export default EventDetailHeader
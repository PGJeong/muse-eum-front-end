import React from 'react'

interface TicketVer1Props {
  photobookId: string
  eventTitle: string
  eventDate: string
  location: string
  imageUrl?: string
  onClick?: () => void
  className?: string
}

const TicketVer1: React.FC<TicketVer1Props> = ({
  photobookId: _photobookId,
  eventTitle,
  eventDate,
  location,
  imageUrl,
  onClick,
  className = ''
}) => {
  return (
    <div 
      className={`w-64 filter drop-shadow-md transition-transform duration-200 hover:-translate-y-2 ${className}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {/* Top Section */}
      <div className="bg-white rounded-t-lg">
        <div className="px-4 pt-4">
          <div className="font-bold text-base mb-1 h-12 flex items-end leading-tight">{eventTitle}</div>
          <div className="text-xs text-gray-500 mb-1">{eventDate}</div>
        </div>
        
        {imageUrl && (
          <div className="px-4 py-4">
            <img 
              src={imageUrl} 
              alt={eventTitle}
              className="w-full h-30 object-cover rounded"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
              }}
            />
          </div>
        )}
        
                <div className="px-4 pb-4 flex justify-between items-end">
          <div className="flex flex-col">
            <div className="font-bold text-sm">{location}</div>
          </div>
 
        </div>
      </div>

      {/* Rip Section */}
      <div className="relative h-5 mx-2 bg-white">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAYAAAACCAYAAAB7Xa1eAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAYdEVYdFNvZnR3YXJlAHBhaW50Lm5ldCA0LjAuOWwzfk4AAAAaSURBVBhXY5g7f97/2XPn/AcCBmSMQ+I/AwB2eyNBlrqzUQAAAABJRU5ErkJggg==")`,
            backgroundSize: '4px 2px',
            backgroundRepeat: 'repeat-x',
            backgroundPosition: 'center',
            boxShadow: '0 1px 0 0 #fff, 0 -1px 0 0 #fff'
          }}
        />
        {/* Left circle */}
        <div 
          className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/2 w-5 h-5 border-5 border-transparent border-t-white border-r-white rounded-full"
          style={{ transform: 'translate(-50%, -50%) rotate(45deg)' }}
        />
        {/* Right circle */}
        <div 
          className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-1/2 w-5 h-5 border-5 border-transparent border-t-white border-r-white rounded-full"
          style={{ transform: 'translate(50%, -50%) rotate(225deg)' }}
        />
      </div>

      {/* Bottom Section */}
      <div className="bg-white py-4 h-18 flex items-center">
        <div 
          className="w-full h-7"
          style={{
            backgroundImage: `url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAF4AAAABCAYAAABXChlMAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAYdEVYdFNvZnR3YXJlAHBhaW50Lm5ldCA0LjAuOWwzfk4AAACPSURBVChTXVAJDsMgDOsrVpELiqb+/4c0DgStQ7JMYogNh2gdvg5VfXFCRIZaC6BOtnoNFpvaumNmwb/71Frrm8XvgYkker1/g9WzMOsohaOGNziRs5inDsAn8yEPengTapJ5bmdZ2Yv7VvfPN6AH2NJx7nOWPTf1/78hoqgxhzw3ZqYG1Dr/9ur3y8vMxgNZhcAUnR4xKgAAAABJRU5ErkJggg==")`,
            backgroundRepeat: 'repeat-y'
          }}
        />
      </div>
    </div>
  )
}

export default TicketVer1

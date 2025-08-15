import React from 'react'

interface TicketVer2Props {
  photobookId: string
  eventTitle: string
  eventDate: string
  eventTime: string
  imageUrl?: string
  onClick?: () => void
  className?: string
}

const TicketVer2: React.FC<TicketVer2Props> = ({
  photobookId,
  eventTitle,
  eventDate,
  eventTime,
  imageUrl,
  onClick,
  className = ''
}) => {
  return (
             <div 
      className={`w-64 bg-white relative shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${className}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
                                                                                                                                                                                                                                                                                                                                                                                                                                                               {/* Top Holes - 반원으로 변경 */}
            <div className="absolute top-0 w-12 h-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-b-full z-20" style={{ left: '-24px' }}></div>
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-b-full z-20"></div>
            <div className="absolute top-0 w-12 h-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-b-full z-20" style={{ right: '-24px' }}></div>

              {/* Title Section */}
        <div className="pt-12 px-6 pb-0">
          <p className="text-lg font-bold text-gray-900 leading-tight">{eventTitle}</p>
        </div>

             {/* Poster/Image Section */}
       <div className="px-6 pt-5 pb-5">
         {imageUrl ? (
           <img 
             src={imageUrl} 
             alt={eventTitle}
             className="w-full object-cover"
             style={{ aspectRatio: '4/5' }}
             onError={(e) => {
               const target = e.target as HTMLImageElement
               target.style.display = 'none'
             }}
           />
         ) : (
           <div className="w-full bg-gray-200 flex items-center justify-center" style={{ aspectRatio: '4/5' }}>
             <svg className="w-20 h-20 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
             </svg>
           </div>
         )}
       </div>

       {/* Date Display Section - 이벤트 사진과 점선 사이 */}
       <div className="px-6 pt-0 pb-6 text-center">
         <div className="text-sm text-gray-600 font-semibold mb-0.5">DATE</div>
         <div className="text-base text-gray-900">{eventDate} </div>
       </div>

                                                                                                                                                                                                                                                                                                                                                                                                                                                               {/* Lower Holes */}
            <div className="relative mx-6 border-t border-dashed border-gray-300">
              <div className="absolute top-0 w-12 h-12 bg-gradient-to-br from-purple-50 to-pink-50 rounded-full" style={{ left: '-48px', transform: 'translateY(-50%)', zIndex: 1 }}></div>
              <div className="absolute top-0 w-12 h-12 bg-gradient-to-br from-purple-50 to-pink-50 rounded-full" style={{ right: '-48px', transform: 'translateY(-50%)', zIndex: 1 }}></div>
            </div>

      {/* Serial/Barcode Section */}
      <div className="px-6 pt-6 pb-8">
        {/* Barcode */}
        <div className="flex justify-center mb-2">
          <div className="flex">
            {Array.from({ length: 54 }, (_, i) => {
              const width = Math.random() > 0.7 ? 2.7 : 1.35;
              return (
                <div 
                  key={i}
                  className="bg-black"
                  style={{ 
                    width: `${width}px`,
                    height: '54px',
                    marginRight: '1px'
                  }}
                ></div>
              );
            })}
          </div>
        </div>
      
                                   {/* Numbers */}
          <div className="flex justify-center">
            <div className="flex text-sm">
              {Array.from({ length: 20 }, (_, i) => (
                <div key={i} className="text-center" style={{ width: '8px' }}>
                  {Math.floor(Math.random() * 10)}
                </div>
              ))}
            </div>
          </div>
      </div>
    </div>
  )
}

export default TicketVer2

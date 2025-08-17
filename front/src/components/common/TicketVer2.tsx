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
  photobookId: _photobookId,
  eventTitle,
  eventDate,
  eventTime: _eventTime,
  imageUrl,
  onClick,
  className = ''
}) => {
  return (
    <div 
      className={`w-64 relative transition-all duration-300 hover:-translate-y-2 ${className}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {/* 그림자용 레이어 */}
      <div 
        className="absolute inset-0 bg-white shadow-2xl hover:shadow-xl transition-shadow duration-300"
        style={{ 
          maskImage: `
            radial-gradient(circle at 0px 0px, transparent 24px, white 25px),
            radial-gradient(circle at 50% 0px, transparent 24px, white 25px),
            radial-gradient(circle at 100% 0px, transparent 24px, white 25px),
            radial-gradient(circle at 0px calc(100% - 90px), transparent 24px, white 25px),
            radial-gradient(circle at 100% calc(100% - 90px), transparent 24px, white 25px)
          `,
          maskComposite: 'intersect',
          WebkitMaskImage: `
            radial-gradient(circle at 0px 0px, transparent 24px, white 25px),
            radial-gradient(circle at 50% 0px, transparent 24px, white 25px),
            radial-gradient(circle at 100% 0px, transparent 24px, white 25px),
            radial-gradient(circle at 0px calc(100% - 138px), transparent 24px, white 25px),
            radial-gradient(circle at 100% calc(100% - 138px), transparent 24px, white 25px)
          `,
          WebkitMaskComposite: 'source-in'
        }}
      ></div>
      
             {/* 마스킹된 콘텐츠 레이어 */}
       <div 
         className="w-full bg-white hover:bg-[#ffe7ff] relative z-10 transition-colors duration-300"
        style={{ 
          maskImage: `
            radial-gradient(circle at 0px 0px, transparent 24px, white 25px),
            radial-gradient(circle at 50% 0px, transparent 24px, white 25px),
            radial-gradient(circle at 100% 0px, transparent 24px, white 25px),
            radial-gradient(circle at 0px calc(100% - 90px), transparent 24px, white 25px),
            radial-gradient(circle at 100% calc(100% - 90px), transparent 24px, white 25px)
          `,
          maskComposite: 'intersect',
          WebkitMaskImage: `
            radial-gradient(circle at 0px 0px, transparent 24px, white 25px),
            radial-gradient(circle at 50% 0px, transparent 24px, white 25px),
            radial-gradient(circle at 100% 0px, transparent 24px, white 25px),
            radial-gradient(circle at 0px calc(100% - 138px), transparent 24px, white 25px),
            radial-gradient(circle at 100% calc(100% - 138px), transparent 24px, white 25px)
          `,
          WebkitMaskComposite: 'source-in'
        }}
      >

              {/* Title Section */}
        <div className="pt-12 px-6 pb-0">
          <p className="text-lg font-bold text-gray-900 leading-tight h-16 flex items-end">{eventTitle}</p>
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

      {/* Dashed line separator */}
      <div className="relative mx-6 border-t border-dashed border-gray-300"></div>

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
    </div>
  )
}

export default TicketVer2

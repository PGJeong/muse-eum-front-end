import { Link } from 'react-router-dom';

export interface EventCardProps {
  id: string;
  title: string;
  date: string;
  imageUrl: string;
  status?: string;
}

const EventCard = ({ id, title, date, imageUrl, status }: EventCardProps) => {
  return (
    <Link to={`/events/${id}`} className="block group">
      <div className="relative aspect-square overflow-hidden rounded-lg shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
        {/* 메인 이미지 */}
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04MCAxMDBDODAgODkuNTQ0NyA4OC4wMDAxIDgxLjUgOTguMDAwMSA4MS41QzEwOC4wMDAxIDgxLjUgMTE2LjAwMDEgODkuNTQ0NyAxMTYuMDAwMSAxMDBDMTE2LjAwMDEgMTEwLjQ1NSAxMDguMDAwMSAxMTguNSA5OC4wMDAxIDExOC41Qzg4LjAwMDEgMTE4LjUgODAgMTEwLjQ1NSA4MCAxMDBaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0xMDAgMTIwQzExMC40NTUgMTIwIDExOC41IDEyOC4wNDUgMTE4LjUgMTM4LjVDMTE4LjUgMTQ4Ljk1NSAxMTAuNDU1IDE1NyAxMDAgMTU3Qzg5LjU0NDcgMTU3IDgxLjUgMTQ4Ljk1NSA4MS41IDEzOC41QzgxLjUgMTI4LjA0NSA4OS41NDQ3IDEyMCAxMDAgMTIwWiIgZmlsbD0iIzlCOUJBQCIvPgo8L3N2Zz4K';
          }}
        />
        
        {/* 호버 오버레이 */}
        <div 
          className="absolute inset-0 bg-black bg-opacity-60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-6"
        >
          {/* 상단 - 이벤트 타이틀과 상태 */}
          <div className="flex justify-between items-start">
            <h3 className="text-white text-xl font-bold leading-tight flex-1 truncate pr-2 text-left">
              {title}
            </h3>
            {status && (
              <span className="flex-shrink-0 px-3 py-1 text-xs bg-white bg-opacity-20 text-white rounded-full">
                {status}
              </span>
            )}
          </div>
          
          {/* 하단 - 일시와 화살표 */}
          <div className="flex justify-between items-end">
            <div className="text-white flex flex-col items-start">
              <svg className="w-5 h-5 text-white mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm">{date.split('T')[0]}</p>
              <p className="text-sm">{date.split('T')[1]?.substring(0, 5)}</p>
            </div>
            
            <div className="w-10 h-10 border-2 border-white rounded-full flex items-center justify-center">
              <svg 
                className="w-5 h-5 text-white" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M7 17L17 7M17 7H7M17 7V17" 
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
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
      <div className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 group-hover:scale-105">
        <div className="aspect-w-16 aspect-h-9 bg-gray-200">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-48 object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04MCAxMDBDODAgODkuNTQ0NyA4OC4wMDAxIDgxLjUgOTguMDAwMSA4MS41QzEwOC4wMDAxIDgxLjUgMTE2LjAwMDEgODkuNTQ0NyAxMTYuMDAwMSAxMDBDMTE2LjAwMDEgMTEwLjQ1NSAxMDguMDAwMSAxMTguNSA5OC4wMDAxIDExOC41Qzg4LjAwMDEgMTE4LjUgODAgMTEwLjQ1NSA4MCAxMDBaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0xMDAgMTIwQzExMC40NTUgMTIwIDExOC41IDEyOC4wNDUgMTE4LjUgMTM4LjVDMTE4LjUgMTQ4Ljk1NSAxMTAuNDU1IDE1NyAxMDAgMTU3Qzg5LjU0NDcgMTU3IDgxLjUgMTQ4Ljk1NSA4MS41IDEzOC41QzgxLjUgMTI4LjA0NSA4OS41NDQ3IDEyMCAxMDAgMTIwWiIgZmlsbD0iIzlCOUJBQCIvPgo8L3N2Zz4K';
            }}
          />
        </div>
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-2 text-gray-800 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
          <p className="text-gray-600 text-sm">{date}</p>
          {status && (
            <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
              {status}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default EventCard; 
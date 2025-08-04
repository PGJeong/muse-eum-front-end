import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import type { Event } from '../types/event';

// 목업 데이터
const MOCK_EVENTS: Record<string, Event> = {
  '1': {
    id: '1',
    title: '봄맞이 콘서트',
    description: '봄을 맞이하는 특별한 콘서트입니다. 따뜻한 봄날의 정취를 느낄 수 있는 아름다운 음악과 함께하는 시간을 가져보세요. 다양한 아티스트들이 참여하여 색다른 경험을 선사합니다.',
    date: '2024-03-20',
    imageUrl: '/api/placeholder/800/600',
    status: 'ONAIR'
  },
  '2': {
    id: '2',
    title: '여름 페스티벌',
    description: '시원한 여름 페스티벌입니다. 뜨거운 여름을 시원하게 보낼 수 있는 다양한 프로그램들이 준비되어 있습니다. 음악, 공연, 먹거리 등 다양한 즐거움이 가득합니다.',
    date: '2024-06-15',
    imageUrl: '/api/placeholder/800/600',
    status: 'UPCOMING'
  },
  '3': {
    id: '3',
    title: '가을 음악회',
    description: '가을의 정취를 느끼는 음악회입니다. 낙엽이 떨어지는 계절에 어울리는 감성적인 음악들을 감상할 수 있습니다. 평화롭고 아름다운 가을의 분위기를 음악과 함께 느껴보세요.',
    date: '2024-09-10',
    imageUrl: '/api/placeholder/800/600',
    status: 'UPCOMING'
  }
};

const EventDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 실제 API 호출로 대체 예정
    const fetchEvent = async () => {
      setLoading(true);
      try {
        // 목업 데이터에서 이벤트 찾기
        const foundEvent = MOCK_EVENTS[id || ''];
        if (foundEvent) {
          setEvent(foundEvent);
        } else {
          // 이벤트를 찾을 수 없는 경우
          setEvent(null);
        }
      } catch (error) {
        console.error('이벤트를 불러오는 중 오류가 발생했습니다:', error);
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEvent();
    }
  }, [id]);

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ONAIR':
        return 'ONAIR';
      case 'UPCOMING':
        return '예정';
      case 'COMPLETED':
        return '완료';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ONAIR':
        return 'bg-red-500';
      case 'UPCOMING':
        return 'bg-blue-500';
      case 'COMPLETED':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  }

  // 날짜 포맷팅 함수
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return dateString
    }
  }

  const handleRetry = () => {
    if (id) {
      const fetchEvent = async () => {
        try {
          setLoading(true)
          setError(null)
          const response = await eventAPI.getEvent(id)
          setEvent(response.result.event)
        } catch (err) {
          console.error('이벤트 상세 정보 로드 실패:', err)
          setError('이벤트 정보를 불러오는데 실패했습니다.')
        } finally {
          setLoading(false)
        }
      }
      fetchEvent()
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">이벤트 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">이벤트를 찾을 수 없습니다</h1>
          <p className="text-gray-600 mb-6">요청하신 이벤트가 존재하지 않거나 삭제되었을 수 있습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* 이벤트 이미지 */}
        <div className="aspect-w-16 aspect-h-9 mb-8">
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-96 object-cover rounded-lg"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgdmlld0JveD0iMCAwIDgwMCA2MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI4MDAiIGhlaWdodD0iNjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0zMjAgMzAwQzMyMCAyNzguMTc5IDMzNy4xNzkgMjYxIDM1OSAyNjFDMzgwLjgyMSAyNjEgMzk4IDI3OC4xNzkgMzk4IDMwMEMzOTggMzIxLjgyMSAzODAuODIxIDMzOSAzNTkgMzM5QzMzNy4xNzkgMzM5IDMyMCAzMjEuODIxIDMyMCAzMDBaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0zNTkgNDgwQzM4MC44MjEgNDgwIDM5OCA0OTguMTc5IDM5OCA1MjBDMzk4IDU0MS44MjEgMzgwLjgyMSA1NTkgMzU5IDU1OUMzMzcuMTc5IDU1OSAzMjAgNTQxLjgyMSAzMjAgNTIwQzMyMCA0OTguMTc5IDMzNy4xNzkgNDgwIDM1OSA0ODBaIiBmaWxsPSIjOUI5QkEwIi8+Cjwvc3ZnPgo=';
            }}
          />
        </div>

        {/* 이벤트 정보 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-800">{event.title}</h1>
            <span className={`px-4 py-2 text-white rounded-full text-sm font-medium ${getStatusColor(event.status)}`}>
              {getStatusText(event.status)}
            </span>
          </div>

          <div className="mb-6">
            <div className="flex items-center text-gray-600 mb-4">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-lg">{event.date}</span>
            </div>
          </div>

          <div className="prose max-w-none">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">이벤트 소개</h2>
            <p className="text-gray-700 leading-relaxed">{event.description}</p>
          </div>

          {/* 추가 정보 섹션 */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">이벤트 정보</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-2">일시</h4>
                <p className="text-gray-600">{event.date}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-2">상태</h4>
                <p className="text-gray-600">{getStatusText(event.status)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage; 

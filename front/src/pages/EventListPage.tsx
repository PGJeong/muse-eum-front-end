import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../components/common/SearchBar';
import EventCard from '../components/events/EventCard';
import type { Event } from '../types/event';

// 목업 데이터
const MOCK_EVENTS: Event[] = [
  {
    id: '1',
    title: '봄맞이 콘서트',
    description: '봄을 맞이하는 특별한 콘서트',
    date: '2024-03-20',
    imageUrl: '/api/placeholder/400/300',
    status: 'ONAIR'
  },
  {
    id: '2',
    title: '여름 페스티벌',
    description: '시원한 여름 페스티벌',
    date: '2024-06-15',
    imageUrl: '/api/placeholder/400/300',
    status: 'UPCOMING'
  },
  {
    id: '3',
    title: '가을 음악회',
    description: '가을의 정취를 느끼는 음악회',
    date: '2024-09-10',
    imageUrl: '/api/placeholder/400/300',
    status: 'UPCOMING'
  },
  {
    id: '4',
    title: '겨울 특별 공연',
    description: '따뜻한 겨울 특별 공연',
    date: '2024-12-25',
    imageUrl: '/api/placeholder/400/300',
    status: 'UPCOMING'
  },
  {
    id: '5',
    title: '신년 카운트다운',
    description: '새해를 맞이하는 카운트다운 파티',
    date: '2023-12-31',
    imageUrl: '/api/placeholder/400/300',
    status: 'COMPLETED'
  },
  {
    id: '6',
    title: '발렌타인 데이 특별 이벤트',
    description: '사랑을 나누는 특별한 이벤트',
    date: '2024-02-14',
    imageUrl: '/api/placeholder/400/300',
    status: 'COMPLETED'
  },
  {
    id: '7',
    title: '스프링 페스티벌',
    description: '봄의 시작을 알리는 페스티벌',
    date: '2024-03-01',
    imageUrl: '/api/placeholder/400/300',
    status: 'COMPLETED'
  },
  {
    id: '8',
    title: '여름 밤 콘서트',
    description: '시원한 여름 밤의 특별한 콘서트',
    date: '2024-07-20',
    imageUrl: '/api/placeholder/400/300',
    status: 'UPCOMING'
  }
];

const EventListPage = () => {
  const [events, setEvents] = useState<Event[]>(MOCK_EVENTS);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>(MOCK_EVENTS);
  const [activeTab, setActiveTab] = useState<'ALL' | 'ONAIR' | 'UPCOMING' | 'COMPLETED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    filterEvents();
  }, [activeTab, searchQuery, events]);

  const filterEvents = () => {
    let filtered = events;

    // 상태별 필터링
    if (activeTab === 'ONAIR') {
      filtered = filtered.filter(event => event.status === 'ONAIR');
    } else if (activeTab === 'UPCOMING') {
      filtered = filtered.filter(event => event.status === 'UPCOMING');
    } else if (activeTab === 'COMPLETED') {
      filtered = filtered.filter(event => event.status === 'COMPLETED');
    }
    // ALL인 경우 필터링하지 않음 (전체 표시)

    // 검색어 필터링
    if (searchQuery.trim()) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredEvents(filtered);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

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

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 헤더 섹션 */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">모든 이벤트</h1>
        <Link
          to="/events/create"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center text-sm"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          생성
        </Link>
      </div>
      
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-8 gap-4">
        {/* 탭 네비게이션 */}
        <div className="flex justify-center lg:justify-start">
          <div className="flex space-x-4">
            <button
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'ALL'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setActiveTab('ALL')}
            >
              전체
            </button>
            <button
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'ONAIR'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setActiveTab('ONAIR')}
            >
              ONAIR
            </button>
            <button
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'UPCOMING'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setActiveTab('UPCOMING')}
            >
              예정
            </button>
            <button
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'COMPLETED'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setActiveTab('COMPLETED')}
            >
              완료
            </button>
          </div>
        </div>

        {/* 검색바 */}
        <div className="flex justify-center lg:justify-end w-full lg:w-auto">
          <div className="w-full max-w-md lg:max-w-lg xl:max-w-xl">
            <SearchBar 
              onSearch={handleSearch} 
            />
          </div>
        </div>
      </div>

      {/* 이벤트 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredEvents.map((event) => (
          <EventCard
            key={event.id}
            id={event.id}
            title={event.title}
            date={event.date}
            imageUrl={event.imageUrl}
            status={getStatusText(event.status)}
          />
        ))}
      </div>

      {/* 결과가 없을 때 */}
      {filteredEvents.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            {searchQuery ? '검색 결과가 없습니다.' : '해당 상태의 이벤트가 없습니다.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default EventListPage; 
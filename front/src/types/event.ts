export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  imageUrl: string;
  status: 'ONAIR' | 'UPCOMING' | 'COMPLETED';
}

export interface EventListResponse {
  events: Event[];
  total: number;
}

export interface EventDetailResponse {
  event: Event;
} 
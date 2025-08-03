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

export interface EventCreateRequest {
  name: string;
  imageUrl: string;
  startAt: string;
  endAt: string;
  breaktime: number;
  calltime: number;
  notice: string;
}

export interface EventCreateResponse {
  success: boolean;
  message: string;
  eventId?: string;
}
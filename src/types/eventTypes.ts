export interface Guest {
  id: string;
  event_id?: string;
  guest_name: string;
  guest_email: string;
  status: 'confirmed' | 'declined' | 'pending';
  sessions?: string[]; // For multi-day event sessions
  payment_status?: 'pending' | 'completed';
  gift_amount?: number;
  created_at?: string;
}

export interface Session {
  id: string;
  title: string;
  date: string;
  time: string;
  capacity: number;
  attendees: string[]; // Array of guest IDs
}

export interface Sponsor {
  id: string;
  name: string;
  logo: string;
  website: string;
  description: string;
  discount?: {
    code: string;
    amount: number;
    type: 'percentage' | 'fixed';
  };
}

export interface EventReport {
  totalInvited: number;
  confirmed: number;
  declined: number;
  pending: number;
  attendance: number;
  giftTotal: number;
  feedback: Array<{
    guestId: string;
    rating: number;
    comment: string;
  }>;
}

export interface Event {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string;
  location: string;
  description?: string;
  image_url?: string;
  guests?: Guest[];
  created_at?: string;
  organizer_id: string; // User ID of the organizer
  is_multi_day?: boolean;
  sessions?: Session[];
  sponsors?: Sponsor[];
  report?: EventReport;
  payment_enabled?: boolean;
  gift_suggestions?: Array<{
    title: string;
    amount: number;
  }>;
  photos?: string[]; // Array of photo URLs
  weather_alert?: boolean;
}

export interface UserEvent {
  eventId: string;
  role: 'organizer' | 'guest';
  status: 'confirmed' | 'declined' | 'pending';
  sessions?: string[]; // For multi-day events
}
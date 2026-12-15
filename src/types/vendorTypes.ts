export type VendorCategory = 
  | 'caterer'
  | 'photographer'
  | 'decorator'
  | 'dj'
  | 'makeup'
  | 'venue'
  | 'planner'
  | 'bakery'
  | 'sound';

export interface CategoryInfo {
  id: VendorCategory;
  name: string;
  icon: string;
  description: string;
}

export interface VendorPackage {
  id: string;
  tier: 'Basic' | 'Standard' | 'Premium';
  name: string;
  price: number; // in ₹
  description: string;
  features: string[];
  maxGuests?: number;
  durationHours?: number;
}

export interface VendorReview {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  comment: string;
  date: string;
  eventName?: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  title: string;
  rating: number;
  reviewCount: number;
  location: string; // e.g. "Bandra West"
  city: string; // e.g. "Mumbai"
  startingPrice: number; // in ₹
  description: string;
  services: string[];
  photos: string[];
  verified: boolean;
  availability: string[]; // ISO Date strings "YYYY-MM-DD"
  packages: VendorPackage[];
  reviews: VendorReview[];
  contactPhone: string;
  contactEmail: string;
  eventTypes: string[]; // e.g. ["Birthday", "Wedding", "Corporate", "Anniversary"]
  featured?: boolean;
}

export interface VendorBooking {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorCategory: VendorCategory;
  vendorPhoto: string;
  vendorCity: string;
  eventId?: string;
  eventTitle: string;
  organizerId: string;
  organizerName: string;
  organizerEmail: string;
  packageId: string;
  packageName: string;
  packageTier: 'Basic' | 'Standard' | 'Premium';
  totalAmount: number; // ₹
  advanceAmount: number; // ₹ (20%-30%)
  paidAmount: number; // ₹
  paymentType: 'advance' | 'full';
  paymentStatus: 'paid' | 'partial' | 'pending';
  bookingStatus: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  bookingDate: string; // YYYY-MM-DD
  venueAddress: string;
  notes: string;
  createdAt: string;
  commissionAmount: number; // 10% platform fee
}

export interface VendorChatMessage {
  id: string;
  bookingId: string;
  sender: 'organizer' | 'vendor';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface AIVendorMatchItem {
  category: VendorCategory;
  vendorId: string;
  vendorName: string;
  packageTier: 'Basic' | 'Standard' | 'Premium';
  estimatedCost: number;
  reason: string;
}

export interface AIVendorMatchResult {
  summary: string;
  totalBudget: number;
  allocatedBudget: number;
  matchedVendors: AIVendorMatchItem[];
  budgetBreakdown: Array<{
    category: string;
    percentage: number;
    amount: number;
  }>;
  savingsTips: string[];
}

export type DhakaArea =
  | 'Gulshan'
  | 'Banani'
  | 'Dhanmondi'
  | 'Uttara'
  | 'Mirpur'
  | 'Bashundhara'
  | 'Mohammadpur'
  | 'Badda'
  | 'Baridhara'
  | 'Aftabnagar';

export type PropertyType = 'Apartment' | 'Studio' | 'Duplex' | 'Bachelor-Friendly';

export type Amenity =
  | 'Generator Backup'
  | 'Lift'
  | 'CCTV & Guard'
  | 'Car Parking'
  | 'Gas Line'
  | 'Furnished'
  | 'Lake/Park View'
  | 'Rooftop Access'
  | 'Wi-Fi Ready';

export interface TenantReview {
  id: string;
  author: string;
  stayDuration: string;
  rating: number;
  date: string;
  comment: string;
  verifiedTenant: boolean;
}

export interface PropertyDeedDoc {
  id: string;
  title: string;
  referenceCode: string;
  verifiedDate: string;
  summary: string;
}

export interface Property {
  id: string;
  title: string;
  area: DhakaArea;
  address: string;
  rentBdt: number;
  depositMonths: number;
  serviceChargeBdt: number;
  bhk: number;
  bathrooms: number;
  sizeSqft: number;
  floorLabel: string;
  facing: string;
  availableFrom: string;
  propertyType: PropertyType;
  amenities: Amenity[];
  verified: boolean;
  featured: boolean;
  trending: boolean;
  rating: number;
  reviewCount: number;
  landlordName: string;
  landlordRole: string;
  landlordResponseTime: string;
  landlordVerifiedSince: string;
  photos: string[];
  description: string;
  reviews: TenantReview[];
  documents: PropertyDeedDoc[];
  smartLockboxAvailable: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'tenant' | 'landlord' | 'system';
  text: string;
  timestamp: string;
  offerAmountBdt?: number;
  offerStatus?: 'pending' | 'accepted' | 'countered';
  sharedDocTitle?: string;
}

export type TourMode = 'guided' | 'smart-lockbox';
export type PaymentMethod = 'bKash' | 'Nagad' | 'Card';
export type BookingStatus = 'Upcoming' | 'Completed' | 'Cancelled';

export interface Booking {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyArea: DhakaArea;
  propertyPhoto: string;
  landlordName: string;
  tourMode: TourMode;
  dateLabel: string;
  timeSlot: string;
  escrowAmountBdt: number;
  escrowTier: 'Tour Verification Hold' | 'Priority Lease Lock';
  paymentMethod: PaymentMethod;
  paymentRef: string;
  nidVerified: boolean;
  nidNumber: string;
  smartLockboxPin?: string;
  negotiatedRentBdt?: number;
  status: BookingStatus;
  createdAt: string;
}

export interface UserAccount {
  name: string;
  email: string;
  phone: string;
  role: 'tenant' | 'landlord';
  nidVerified: boolean;
  nidNumber: string;
  occupation: string;
  preferredArea: DhakaArea | 'Any Dhaka Area';
  monthlyBudgetBdt: number;
}

export type MainTab = 'home' | 'search' | 'bookings' | 'profile';
export type ActiveWorkflow = 'none' | 'detail' | 'chat' | 'schedule' | 'post-listing';

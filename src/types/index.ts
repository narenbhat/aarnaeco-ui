export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  roles: string[];
  permissions: string[];
  zone_ids?: string[];
  state?: string;
  district?: string;
  city?: string;
  pincode?: string;
  address?: string;
  kyc_type?: string;
  kyc_number?: string;
  payout_type?: string;
  payout_address?: string;
  is_verified: boolean;
  is_active: boolean;
  is_onboarded: boolean;
  avatar_url?: string;
  phone?: string;
  current_latitude?: number;
  current_longitude?: number;
  license_expiry?: string;
  insurance_expiry?: string;
  driving_license_number?: string;
  driving_license_doc_url?: string;
  rc_number?: string;
  rc_doc_url?: string;
  vehicle_number?: string;
  vehicle_doc_url?: string;
  insurance_number?: string;
  insurance_doc_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Permission {
  id: string;
  name: string;
  description: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions?: Permission[];
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  endpoint: string;
  ip_address: string;
  user_agent: string;
  details?: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface APIResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string>;
}

export interface PaginatedData<T> {
  users?: T[];
  audit_logs?: T[];
  total: number;
  page: number;
  limit: number;
}
export interface UserQueryFilters {
  page?: number;
  limit?: number;
  sort_by?: string;
  order?: "asc" | "desc";
  search?: string;
  filter?: string;
}
export interface AuditLogQueryFilters {
  page?: number;
  limit?: number;
}

export interface PickupRequest {
  id: string;
  donor_id: string;
  donor?: User;
  collector_id?: string;
  collector?: User;
  estimated_volume: number;
  actual_volume?: number;
  oil_type: string;
  ffa?: number;
  moisture?: number;
  grade?: string;
  payout_amount?: number;
  status: string;
  discharged?: boolean;
  scheduled_slot: string;
  latitude: number;
  longitude: number;
  photo_scale_url?: string;
  photo_oil_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Tank {
  id: string;
  warehouse_id: string;
  name: string;
  grade: string;
  capacity: number;
  current_volume: number;
  temperature: number;
  last_cleaned_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Bid {
  id: string;
  lot_id: string;
  recycler_id: string;
  recycler?: User;
  price_per_l: number;
  total_amount: number;
  created_at: string;
}

export interface AuctionLot {
  id: string;
  warehouse_id: string;
  batch_number: string;
  grade: string;
  total_volume: number;
  floor_price: number;
  status: string;
  closes_at: string;
  bids?: Bid[];
  created_at: string;
  updated_at: string;
}

export interface CommunitySummary {
  streak_weeks: number;
  total_volume: number;
  tier: string;
  next_tier: string;
  target_volume: number;
  progress_percentage: number;
  city: string;
  rank: number;
  total_partners: number;
  city_total_volume: number;
}

export interface LeaderboardItem {
  rank: number;
  name: string;
  volume: string;
  volume_liters: number;
  points: number;
  badge: string;
  is_user: boolean;
}

export interface CommunityStreamItem {
  partner: string;
  action: string;
  time: string;
  impact: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  type: 'pickup' | 'dispute' | 'auction' | 'system';
}

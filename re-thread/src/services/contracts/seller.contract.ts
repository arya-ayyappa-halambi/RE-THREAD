import type { SellerProfile, Listing, Order, RentalBooking } from '@/shared/types';

export interface SellerDashboard {
  totalSales: number;
  activeListings: number;
  activeRentals: number;
  totalEarnings: number;
  ratingAvg: number;
  recentOrders: Order[];
  attentionItems: {
    type: 'rental-qc-due' | 'return-request' | 'ai-flagged';
    refId: string;
    message: string;
  }[];
}

export interface StatementProductItem {
  listingId: string;
  title: string;
  images?: string[];
  brand?: string;
  size?: string;
  condition?: string;
  code?: string;
  kind?: 'sale' | 'rent';
  price: number;
  feeRate: number;
  feeAmount: number;
  netPayout: number;
}

export interface StatementItem {
  id?: string;
  orderId?: string;
  orderCode?: string;
  date: string;
  description: string;
  amount: number;
  grossAmount?: number;
  platformFee?: number;
  status?: 'settled' | 'dispatched' | 'pending';
  items?: StatementProductItem[];
}

export interface EarningsSummary {
  totalPayout: number;
  pendingPayout: number;
  feeBreakdown: { label: string; amount: number; rate?: number }[];
  statement: StatementItem[];
}

export interface ReturnQueueItem {
  orderId: string;
  listingId: string;
  reason: string;
  requestedAt: string;
  photos?: string[];
  type?: string;
  ticketId?: string;
}

export interface ReturnDecision {
  approved: boolean;
  reason?: string;
}

export interface SellerContract {
  dashboard(): Promise<SellerDashboard>;
  listings(): Promise<Listing[]>;
  orders(): Promise<Order[]>;
  updateOrderStatus(orderId: string, status: Order['status']): Promise<Order>;
  rentalsCalendar(): Promise<RentalBooking[]>;
  returnsQueue(): Promise<ReturnQueueItem[]>;
  decideReturn(orderId: string, decision: ReturnDecision): Promise<void>;
  earnings(): Promise<EarningsSummary>;
  getProfile(id: string): Promise<SellerProfile>;
  updateStore(data: Partial<NonNullable<SellerProfile['store']>>): Promise<SellerProfile>;
  applyForVerification(): Promise<void>;
  topSellers(): Promise<SellerProfile[]>;
}

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { seller as sellerService } from '@/services';
import type { SellerDashboard } from '@/services/contracts/seller.contract';
import type { Listing, Order } from '@/shared/types';
import { Badge, Button, Skeleton } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { SellerLockedCard } from '../components/SellerLockedCard';
import {
  Tag,
  ShoppingBag,
  CalendarDays,
  IndianRupee,
  Star,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export const SellerOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState<SellerDashboard | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([sellerService.dashboard(), sellerService.listings()])
      .then(([dashRes, listRes]) => {
        if (!active) return;
        if (dashRes.status === 'fulfilled') setDashboard(dashRes.value);
        if (listRes.status === 'fulfilled') setListings(listRes.value);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-28 w-full" />)}
        </div>
      </div>
    );
  }

  // Locked state check: if user has never created a listing or made a sale
  const isLocked = listings.length === 0 && (dashboard?.totalSales ?? 0) === 0;

  if (isLocked) {
    return <SellerLockedCard />;
  }

  return (
    <div data-testid="seller-overview-page" className="max-w-[1280px] mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Seller Hub</span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Performance Overview</h1>
        </div>
        <Button variant="primary" size="sm" onClick={() => navigate(ROUTES.SELL_NEW)} data-testid="overview-new-listing-btn">
          <PlusCircle className="w-4 h-4 mr-1.5" /> <span>New Listing</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="border border-line bg-paper p-4 space-y-1">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[11px] uppercase tracking-wider font-medium">Active Listings</span>
            <Tag className="w-4 h-4 text-ink" />
          </div>
          <p className="text-2xl font-mono font-medium text-ink" data-testid="kpi-active-listings">
            {dashboard?.activeListings ?? listings.length}
          </p>
        </div>

        <div className="border border-line bg-paper p-4 space-y-1">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[11px] uppercase tracking-wider font-medium">Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-ink" />
          </div>
          <p className="text-2xl font-mono font-medium text-ink" data-testid="kpi-total-sales">
            {dashboard?.totalSales ?? 0}
          </p>
        </div>

        <div className="border border-line bg-paper p-4 space-y-1">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[11px] uppercase tracking-wider font-medium">Rentals Out</span>
            <CalendarDays className="w-4 h-4 text-ink" />
          </div>
          <p className="text-2xl font-mono font-medium text-ink">{dashboard?.activeRentals ?? 0}</p>
        </div>

        <div className="border border-line bg-paper p-4 space-y-1">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[11px] uppercase tracking-wider font-medium">Net Earnings</span>
            <IndianRupee className="w-4 h-4 text-ink" />
          </div>
          <p className="text-2xl font-mono font-medium text-ink" data-testid="kpi-earnings">
            {formatINR(dashboard?.totalEarnings ?? 0)}
          </p>
        </div>

        <div className="border border-line bg-paper p-4 space-y-1">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[11px] uppercase tracking-wider font-medium">Store Rating</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <p className="text-2xl font-mono font-medium text-ink flex items-baseline gap-1">
            {dashboard?.ratingAvg.toFixed(1)} <span className="text-xs text-muted font-normal">/ 5.0</span>
          </p>
        </div>
      </div>

      {/* Verification Status Banner */}
      <div className="p-4 bg-mist border border-line flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-ok shrink-0" />
          <div>
            <p className="text-xs font-medium text-ink uppercase tracking-wider">Verification Badge Active</p>
            <p className="text-[11px] text-muted">Your store benefits from 1.3x boost in Recommended searches.</p>
          </div>
        </div>
        <Link to={ROUTES.SELLER_STORE} className="text-xs uppercase tracking-wider underline text-ink shrink-0">
          Store Settings →
        </Link>
      </div>

      {/* Needs Attention Items */}
      {dashboard?.attentionItems && dashboard.attentionItems.length > 0 && (
        <div className="border border-line bg-paper p-5 space-y-3">
          <h2 className="text-xs uppercase tracking-wider font-medium text-ink flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-warn" /> Needs Attention ({dashboard.attentionItems.length})
          </h2>
          <div className="divide-y divide-line/60">
            {dashboard.attentionItems.map((item: { type: string; refId: string; message: string }, idx: number) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <span className="text-ink">{item.message}</span>
                <Badge variant="warn" size="sm">Action</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders Preview */}
      <div className="border border-line bg-paper p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-line">
          <h2 className="text-xs uppercase tracking-wider font-medium text-ink">Recent Buyer Orders</h2>
          <Link to={ROUTES.SELLER_ORDERS} className="text-xs text-muted hover:text-ink flex items-center gap-1">
            <span>View All</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {(dashboard?.recentOrders?.length ?? 0) === 0 ? (
          <p className="text-xs text-muted py-4 text-center">No recent orders yet. New orders will appear here for fulfillment.</p>
        ) : (
          <div className="divide-y divide-line/60">
            {dashboard?.recentOrders.map((o: Order) => (
              <div key={o.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-mono font-medium text-ink">{o.code ?? o.id}</p>
                  <p className="text-[11px] text-muted">{o.address?.locality ?? 'Bengaluru'} · {o.payment.toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <Badge variant="ok" size="sm">{o.status}</Badge>
                  <p className="font-mono text-ink mt-0.5">{formatINR(o.pricing.total)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerOverviewPage;

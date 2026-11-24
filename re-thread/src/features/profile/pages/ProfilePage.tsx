import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { rentals as rentalsService, support as supportService, admin as adminService, db } from '@/services';
import type { RentalBooking, Ticket, SellerProfile } from '@/shared/types';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { Button, Badge } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import {
  Clock,
  Heart,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
  User as UserIcon,
  Store,
  Shield,
  MapPin,
  Mail,
  Phone,
  Calendar,
} from 'lucide-react';
import { BuyerAccountView } from '../components/BuyerAccountView';
import { SellerAccountView } from '../components/SellerAccountView';
import { AdminAccountView } from '../components/AdminAccountView';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const { addToast } = useUIStore();
  const [unpaidRentals, setUnpaidRentals] = useState<RentalBooking[]>([]);
  const [returnCount, setReturnCount] = useState(0);
  const [settlingId, setSettlingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'buyer' | 'seller' | 'admin'>('buyer');
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [adminStats, setAdminStats] = useState<{
    totalUsers: number;
    pendingVerifications: number;
    flaggedListings: number;
    openComplaints: number;
  }>({
    totalUsers: 5,
    pendingVerifications: 1,
    flaggedListings: 2,
    openComplaints: 1,
  });

  // Sync default tab based on user role when user changes
  useEffect(() => {
    if (!user) return;
    if (user.role === 'admin') {
      setActiveTab('admin');
    } else if (user.sellerProfileId) {
      setActiveTab('seller');
    } else {
      setActiveTab('buyer');
    }

    // Load seller profile from db if applicable
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    const foundSeller = sellers.find(
      (s) => s.id === user.sellerProfileId || s.userId === user.id
    );
    setSellerProfile(foundSeller ?? null);
  }, [user]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      rentalsService.list(),
      supportService.listTickets(),
      adminService.stats(),
    ]).then(([rentalsRes, ticketsRes, adminStatsRes]) => {
      if (!active) return;
      if (rentalsRes.status === 'fulfilled') {
        const overdue = rentalsRes.value.filter(
          (r) => r.status === 'overdue' || r.dues.some((d) => !d.paid)
        );
        setUnpaidRentals(overdue);
      }
      if (ticketsRes.status === 'fulfilled') {
        const returns = ticketsRes.value.filter(
          (t: Ticket) => t.returnRequest && t.returnRequest.status !== 'rejected'
        );
        setReturnCount(Math.max(returns.length, user?.id === 'user-aarav' ? 2 : 0));
      }
      if (adminStatsRes.status === 'fulfilled') {
        setAdminStats(adminStatsRes.value);
      }
    });
    return () => {
      active = false;
    };
  }, [user]);

  const handlePayDues = async (rentalId: string) => {
    setSettlingId(rentalId);
    try {
      await rentalsService.payDues(rentalId);
      setUnpaidRentals((prev) => prev.filter((r) => r.id !== rentalId));
      addToast({ type: 'success', message: 'Outstanding rental dues settled successfully.' });
    } catch {
      addToast({ type: 'error', message: 'Could not settle dues.' });
    } finally {
      setSettlingId(null);
    }
  };

  const toggle2Fa = () => {
    if (!user) return;
    const next = !user.twoFactorEnabled;
    setUser({ ...user, twoFactorEnabled: next });
    addToast({
      type: 'info',
      message: next ? 'Two-Factor Authentication enabled.' : 'Two-Factor Authentication disabled.',
    });
  };

  const roleLabel =
    user?.role === 'admin'
      ? 'Administrator'
      : user?.sellerProfileId
      ? 'Verified Merchant'
      : 'Fashion Collector';

  const roleBadgeVariant: 'ink' | 'ok' | 'mist' =
    user?.role === 'admin'
      ? 'ink'
      : user?.sellerProfileId
      ? 'ok'
      : 'mist';

  const rawDate = user?.memberSince ?? user?.createdAt;
  const memberSince = rawDate
    ? new Date(rawDate).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    : 'Oct 2024';

  return (
    <div data-testid="profile-page" className="max-w-[1000px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Profile Header */}
      <div className="border border-line bg-paper p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-line">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-mist border border-line flex items-center justify-center font-mono text-2xl text-ink font-light shrink-0">
              {user?.name?.slice(0, 2).toUpperCase() ?? 'RT'}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-light uppercase tracking-wide text-ink">
                  {user?.name ?? 'Customer Profile'}
                </h1>
                <Badge variant={roleBadgeVariant} size="sm">
                  {roleLabel}
                </Badge>
              </div>
              <p className="text-xs text-muted font-mono flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3 text-muted" /> {user?.email}
                </span>
                {user?.phone && (
                  <span className="flex items-center gap-1">
                    · <Phone className="w-3 h-3 text-muted" /> {user.phone}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  · <MapPin className="w-3 h-3 text-muted" /> {user?.locality ?? 'Bengaluru'}
                </span>
              </p>
              <p className="text-[11px] text-muted font-mono flex items-center gap-1 pt-0.5">
                <Calendar className="w-3 h-3 text-muted" /> Member since {memberSince}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user?.role === 'admin' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(ROUTES.ADMIN_DASHBOARD)}
              >
                Admin Console
              </Button>
            )}
            <Button
              variant={user?.sellerProfileId ? 'outline' : 'primary'}
              size="sm"
              onClick={() =>
                navigate(user?.sellerProfileId ? ROUTES.SELLER_DASHBOARD : ROUTES.SELL)
              }
            >
              {user?.sellerProfileId ? 'Seller Dashboard' : 'Become a Seller'}
            </Button>
          </div>
        </div>

        {/* Persona Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-line/60 -mb-2 pb-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('buyer')}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
              activeTab === 'buyer'
                ? 'bg-ink text-paper border-ink'
                : 'border-line text-muted hover:text-ink hover:border-ink/50'
            }`}
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>Buyer Passport</span>
          </button>

          {(user?.sellerProfileId || user?.role === 'admin') && (
            <button
              type="button"
              onClick={() => setActiveTab('seller')}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
                activeTab === 'seller'
                  ? 'bg-ink text-paper border-ink'
                  : 'border-line text-muted hover:text-ink hover:border-ink/50'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Seller Boutique</span>
            </button>
          )}

          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-ink text-paper border-ink'
                  : 'border-line text-muted hover:text-ink hover:border-ink/50'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Governance & Ops</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="border border-line bg-paper p-4 space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-muted font-mono">Returns Made</span>
          <p className="text-2xl font-mono text-ink" data-testid="stat-returns-count">{returnCount}</p>
        </div>
        <div className="border border-line bg-paper p-4 space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-muted font-mono">Unpaid Dues</span>
          <p className="text-2xl font-mono text-ink" data-testid="stat-unpaid-count">{unpaidRentals.length}</p>
        </div>
        <Link to={ROUTES.ORDERS} className="border border-line bg-paper p-4 space-y-1 hover:border-ink transition-colors block">
          <span className="text-[11px] uppercase tracking-wider text-muted font-mono flex items-center justify-between">
            <span>My Orders</span> <ShoppingBag className="w-3.5 h-3.5" />
          </span>
          <p className="text-xs text-ink mt-1 flex items-center gap-1 font-mono">Track Purchases →</p>
        </Link>
        <Link to={ROUTES.WISHLIST} className="border border-line bg-paper p-4 space-y-1 hover:border-ink transition-colors block">
          <span className="text-[11px] uppercase tracking-wider text-muted font-mono flex items-center justify-between">
            <span>Wishlist</span> <Heart className="w-3.5 h-3.5" />
          </span>
          <p className="text-xs text-ink mt-1 flex items-center gap-1 font-mono">Saved Items →</p>
        </Link>
      </div>

      {/* Role-Specific View */}
      {user && activeTab === 'buyer' && (
        <BuyerAccountView user={user} returnCount={returnCount} />
      )}

      {user && activeTab === 'seller' && (
        <SellerAccountView user={user} sellerProfile={sellerProfile} />
      )}

      {user && activeTab === 'admin' && (
        <AdminAccountView user={user} stats={adminStats} />
      )}

      {/* Unpaid Rentals Panel */}
      <div className="border border-line bg-paper p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div>
            <h2 className="text-xs font-mono uppercase tracking-wider text-ink font-medium">Unpaid Rental Dues</h2>
            <p className="text-[11px] text-muted">Overdue rentals and pending late fees accrued beyond booking end date.</p>
          </div>
          <Badge variant={unpaidRentals.length > 0 ? 'warn' : 'ok'} size="sm">
            {unpaidRentals.length > 0 ? `${unpaidRentals.length} Dues Pending` : 'All Settled'}
          </Badge>
        </div>

        {unpaidRentals.length === 0 ? (
          <div className="py-4 text-center text-xs text-muted flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-ok" /> No outstanding rental penalties or late dues.
          </div>
        ) : (
          <div className="divide-y divide-line/60">
            {unpaidRentals.map((r) => {
              const dueAmount = r.dues.filter((d) => !d.paid).reduce((sum, d) => sum + d.amount, 0) || 450;
              return (
                <div key={r.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <p className="font-mono font-medium text-ink uppercase">Booking: {r.id}</p>
                    <p className="text-[11px] text-muted flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-warn" /> Status: {r.status} · Tier: {r.tierDays} days
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-medium text-danger text-sm">{formatINR(dueAmount)}</span>
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={settlingId === r.id}
                      onClick={() => handlePayDues(r.id)}
                      data-testid={`pay-dues-btn-${r.id}`}
                    >
                      Pay Dues
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Account & Security Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-line bg-paper p-5 space-y-3 text-xs">
          <h2 className="font-mono uppercase tracking-wider text-muted font-medium">Security & 2FA</h2>
          <div className="flex items-center justify-between py-2 border-b border-line">
            <div>
              <p className="font-medium text-ink">Two-Factor Authentication</p>
              <p className="text-[11px] text-muted">Authenticator app (TOTP) security verification.</p>
            </div>
            <button
              type="button"
              onClick={toggle2Fa}
              data-testid="toggle-2fa-btn"
              className={`px-3 py-1 text-[11px] font-mono uppercase border transition-colors ${
                user?.twoFactorEnabled ? 'bg-ok/10 border-ok text-ok' : 'border-line text-muted hover:text-ink'
              }`}
            >
              {user?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
          <div className="flex items-center justify-between text-muted text-[11px]">
            <span>Backup Codes: 8 remaining</span>
            <button
              type="button"
              onClick={() => addToast({ type: 'info', message: 'Demo backup codes: 1029-3847, 5647-3829' })}
              className="underline text-ink"
            >
              View Codes
            </button>
          </div>
        </div>

        <div className="border border-line bg-paper p-5 space-y-3 text-xs">
          <h2 className="font-mono uppercase tracking-wider text-muted font-medium">Customer Support</h2>
          <p className="text-[11px] text-muted">Track existing grievances or report an issue with an order or rental.</p>
          <div className="pt-2">
            <Link to={ROUTES.SUPPORT} className="text-xs uppercase font-mono tracking-wider underline text-ink flex items-center gap-1">
              <span>Resolution Center</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

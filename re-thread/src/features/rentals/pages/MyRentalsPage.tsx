import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { rentals as rentalsService, catalog } from '@/services';
import type { RentalBooking, Listing } from '@/shared/types';
import { Badge, EmptyState, Skeleton } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { CalendarRange, ArrowRight, AlertTriangle, ShieldCheck } from 'lucide-react';

export const MyRentalsPage: React.FC = () => {
  const navigate = useNavigate();
  const [rentals, setRentals] = useState<RentalBooking[]>([]);
  const [listingsMap, setListingsMap] = useState<Record<string, Listing>>({});
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all' | 'active' | 'overdue' | 'closed'>('all');

  useEffect(() => {
    let active = true;
    rentalsService.list()
      .then(async (bookings) => {
        if (!active) return;
        setRentals(bookings);

        // Fetch listings
        const uniqueListingIds = Array.from(new Set(bookings.map((b) => b.listingId)));
        const listingResults = await Promise.allSettled(
          uniqueListingIds.map((id) => catalog.getListing(id))
        );
        if (!active) return;
        const map: Record<string, Listing> = {};
        listingResults.forEach((res) => {
          if (res.status === 'fulfilled' && res.value) {
            map[res.value.id] = res.value;
          }
        });
        setListingsMap(map);
      })
      .catch(() => { if (active) setRentals([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredRentals = rentals.filter((r) => {
    if (tab === 'all') return true;
    if (tab === 'active') return ['confirmed', 'in-transit', 'active', 'return-due'].includes(r.status);
    if (tab === 'overdue') return r.status === 'overdue' || r.dues.some((d) => !d.paid);
    if (tab === 'closed') return r.status === 'closed';
    return true;
  });

  return (
    <div data-testid="my-rentals-page" className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-line mb-6">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Occasion Wardrobe</span>
        <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-wide text-ink mt-0.5 flex items-center gap-2">
          <CalendarRange className="w-6 h-6 stroke-[1.5]" /> My Rentals
        </h1>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 pb-4 mb-6 border-b border-line overflow-x-auto no-scrollbar">
        {(['all', 'active', 'overdue', 'closed'] as const).map((t) => (
          <button
            key={t}
            type="button"
            data-testid={`rentals-tab-${t}`}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 text-xs uppercase tracking-wider transition-colors shrink-0 ${
              tab === t
                ? 'border-b-2 border-ink text-ink font-medium'
                : 'text-muted hover:text-ink'
            }`}
          >
            {t === 'all' ? 'All Rentals' : t} ({
              t === 'all'
                ? rentals.length
                : t === 'active'
                ? rentals.filter((r) => ['confirmed', 'in-transit', 'active', 'return-due'].includes(r.status)).length
                : t === 'overdue'
                ? rentals.filter((r) => r.status === 'overdue' || r.dues.some((d) => !d.paid)).length
                : rentals.filter((r) => r.status === 'closed').length
            })
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => <Skeleton key={n} className="h-28 w-full" />)}
        </div>
      ) : filteredRentals.length === 0 ? (
        <EmptyState
          title={tab === 'all' ? 'No rentals found' : `No ${tab} rentals`}
          description="Rent designer sarees, sherwanis, and suits for your Bengaluru events."
          actionLabel="Explore Rental Collection"
          onAction={() => navigate(ROUTES.RENT)}
        />
      ) : (
        <div className="space-y-4">
          {filteredRentals.map((booking) => {
            const listing = listingsMap[booking.listingId];
            const hasUnpaidDues = booking.dues.some((d) => !d.paid);
            const unpaidAmount = booking.dues.filter((d) => !d.paid).reduce((s, d) => s + d.amount, 0);

            const badgeVariant =
              booking.status === 'closed'
                ? 'ok'
                : booking.status === 'overdue' || hasUnpaidDues
                ? 'danger'
                : 'warn';

            return (
              <div
                key={booking.id}
                data-testid={`rental-card-${booking.id}`}
                className="border border-line bg-paper p-4 sm:p-5 hover:border-ink transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  {listing && (
                    <div className="w-14 h-18 bg-mist overflow-hidden shrink-0 border border-line">
                      <img
                        src={listing.images[0] ?? ''}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs font-mono font-medium text-ink">
                        #{booking.id.slice(0, 8)}
                      </span>
                      <Badge variant={badgeVariant} size="sm">
                        {booking.status.replace('-', ' ')}
                      </Badge>
                      {hasUnpaidDues && (
                        <span className="text-[11px] font-mono text-danger font-medium flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {formatINR(unpaidAmount)} due
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-medium text-ink truncate">
                      {listing?.title ?? `Rental Item ${booking.listingId.slice(0, 8)}`}
                    </p>

                    <p className="text-[11px] text-muted font-mono">
                      {formatDate(booking.startDate)} — {formatDate(booking.endDate)} ({booking.tierDays} days)
                    </p>

                    <div className="flex items-center gap-2 pt-0.5 text-[11px] text-muted">
                      <span className="flex items-center gap-1 text-ok">
                        <ShieldCheck className="w-3 h-3" /> Deposit: {formatINR(booking.deposit)}
                      </span>
                      <span>·</span>
                      <span className="capitalize">{booking.delivery}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-line shrink-0">
                  <div className="text-right">
                    <p className="text-xs text-muted">Rental Fee</p>
                    <p className="text-sm font-mono font-medium text-ink">{formatINR(booking.rent)}</p>
                  </div>
                  <Link
                    to={`${ROUTES.RENTALS}/${booking.id}`}
                    data-testid={`rental-view-btn-${booking.id}`}
                    className="inline-flex items-center gap-1 text-xs uppercase tracking-wider font-medium text-ink hover:text-muted transition-colors"
                  >
                    <span>View QC & Tracking</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRentalsPage;

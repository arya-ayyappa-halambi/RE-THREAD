import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { seller as sellerService, rentals as rentalsService, catalog } from '@/services';
import type { RentalBooking, Listing } from '@/shared/types';
import { Badge, Button, EmptyState, Skeleton } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { useUIStore } from '@/stores/ui.store';
import { CalendarRange, Sparkles, CheckCircle2, ExternalLink, ArrowRight, ShoppingBag } from 'lucide-react';

export const SellerRentalsPage: React.FC = () => {
  const { addToast } = useUIStore();
  const [rentals, setRentals] = useState<RentalBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [listingsMap, setListingsMap] = useState<Record<string, Listing>>({});

  useEffect(() => {
    let active = true;
    sellerService.rentalsCalendar()
      .then((res) => {
        if (!active) return;
        setRentals(res);

        const listingIds = Array.from(new Set(res.map((r) => r.listingId).filter(Boolean)));
        if (listingIds.length > 0) {
          Promise.allSettled(listingIds.map((id) => catalog.getListing(id))).then((results) => {
            if (!active) return;
            const map: Record<string, Listing> = {};
            results.forEach((r) => {
              if (r.status === 'fulfilled' && r.value) {
                map[r.value.id] = r.value;
              }
            });
            setListingsMap(map);
          });
        }
      })
      .catch(() => { if (active) setRentals([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handlePerformSellerQc = async (bookingId: string, stage: 'pre-delivery' | 'post-pickup') => {
    try {
      const updated = await rentalsService.submitQc(bookingId, stage, {
        photos: ['/mock/seller-qc.jpg'],
        checklist: { ironed: true, clean: true, noDamage: true, sizeMatches: true },
      });
      setRentals((prev) => prev.map((r) => (r.id === bookingId ? updated : r)));
      addToast({ type: 'success', message: `${stage === 'pre-delivery' ? 'Pre-delivery' : 'Post-pickup'} QC completed & approved!` });
    } catch {
      addToast({ type: 'error', message: 'Could not complete QC inspection.' });
    }
  };

  return (
    <div data-testid="seller-rentals-page" className="max-w-[1280px] mx-auto space-y-6">
      <div className="pb-4 border-b border-line">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Occasion Bookings</span>
        <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Rentals Calendar & QC</h1>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2].map((n) => <Skeleton key={n} className="h-28 w-full" />)}</div>
      ) : rentals.length === 0 ? (
        <EmptyState
          title="No rental bookings yet"
          description="Garments listed for rent will display their reservation calendar and QC tasks here."
        />
      ) : (
        <div className="space-y-5">
          {rentals.map((booking) => {
            const preDeliveryDone = booking.qc.some((q) => q.stage === 'pre-delivery');
            const postPickupDone = booking.qc.some((q) => q.stage === 'post-pickup');
            const listing = listingsMap[booking.listingId];
            const listingUrl = ROUTES.RENT_DETAIL.replace(':id', booking.listingId);

            return (
              <div key={booking.id} data-testid={`seller-rental-card-${booking.id}`} className="border border-line bg-paper p-5 space-y-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-medium text-ink">#{booking.id.slice(0, 8)}</span>
                      <Badge variant={booking.status === 'closed' ? 'ok' : 'warn'} size="sm">
                        {booking.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted mt-1 font-mono">
                      {formatDate(booking.startDate)} — {formatDate(booking.endDate)} ({booking.tierDays} days rental window)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono font-medium text-ink">Rent: {formatINR(booking.rent)}</p>
                    <p className="text-[11px] text-ok font-mono">Deposit: {formatINR(booking.deposit)}</p>
                  </div>
                </div>

                {/* Garment Details & Direct Link */}
                <div className="p-3 bg-mist/20 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Link
                      to={listingUrl}
                      className="w-12 h-16 sm:w-14 sm:h-18 bg-mist overflow-hidden shrink-0 border border-line hover:opacity-90 transition-opacity flex items-center justify-center"
                      title="View rental garment"
                    >
                      {listing?.images?.[0] ? (
                        <img
                          src={listing.images[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ShoppingBag className="w-4 h-4 text-muted" />
                      )}
                    </Link>

                    <div className="min-w-0 space-y-1">
                      <Link
                        to={listingUrl}
                        className="text-xs sm:text-sm font-medium text-ink hover:underline line-clamp-1 inline-flex items-center gap-1.5 group"
                      >
                        <span>{listing?.title ?? `Garment #${booking.listingId.slice(0, 8)}`}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-muted group-hover:text-ink shrink-0" />
                      </Link>

                      <div className="flex items-center gap-2 flex-wrap text-[11px] text-muted font-mono">
                        {listing?.brand && <span className="text-ink font-medium">{listing.brand}</span>}
                        {listing?.brand && <span>·</span>}
                        {listing?.size && <span>Size: {listing.size}</span>}
                        {listing?.code && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5 text-ink bg-mist px-1.5 py-0.5">
                              <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                              {listing.code}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link
                    to={listingUrl}
                    className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-ink hover:text-muted hover:underline shrink-0"
                  >
                    <span>View Listing</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="p-4 bg-mist border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-medium uppercase tracking-wider text-ink flex items-center gap-1.5">
                      <CalendarRange className="w-3.5 h-3.5 text-ink" /> Seller QC Responsibilities
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">
                      Stage 1: Pre-delivery ironed check · Stage 4: Post-pickup inspection
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {!preDeliveryDone && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handlePerformSellerQc(booking.id, 'pre-delivery')}
                        data-testid={`seller-qc-pre-${booking.id}`}
                      >
                        <Sparkles className="w-3.5 h-3.5 mr-1" /> Complete Pre-Delivery QC
                      </Button>
                    )}
                    {preDeliveryDone && !postPickupDone && booking.status === 'picked-up' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handlePerformSellerQc(booking.id, 'post-pickup')}
                        data-testid={`seller-qc-post-${booking.id}`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-ok" /> Finalize Return Inspection
                      </Button>
                    )}
                    {postPickupDone && (
                      <span className="text-ok font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> All Seller QC Complete
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SellerRentalsPage;

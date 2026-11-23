import React, { useEffect, useState } from 'react';
import { seller as sellerService, rentals as rentalsService } from '@/services';
import type { RentalBooking } from '@/shared/types';
import { Badge, Button, EmptyState, Skeleton } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { useUIStore } from '@/stores/ui.store';
import { CalendarRange, Sparkles, CheckCircle2 } from 'lucide-react';

export const SellerRentalsPage: React.FC = () => {
  const { addToast } = useUIStore();
  const [rentals, setRentals] = useState<RentalBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    sellerService.rentalsCalendar()
      .then((res) => { if (active) setRentals(res); })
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
        <div className="space-y-4">
          {rentals.map((booking) => {
            const preDeliveryDone = booking.qc.some((q) => q.stage === 'pre-delivery');
            const postPickupDone = booking.qc.some((q) => q.stage === 'post-pickup');

            return (
              <div key={booking.id} data-testid={`seller-rental-card-${booking.id}`} className="border border-line bg-paper p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-medium text-ink">#{booking.id.slice(0, 8)}</span>
                      <Badge variant={booking.status === 'closed' ? 'ok' : 'warn'} size="sm">
                        {booking.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted mt-0.5 font-mono">
                      {formatDate(booking.startDate)} — {formatDate(booking.endDate)} ({booking.tierDays} days)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono font-medium text-ink">Rent: {formatINR(booking.rent)}</p>
                    <p className="text-[11px] text-ok font-mono">Deposit: {formatINR(booking.deposit)}</p>
                  </div>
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

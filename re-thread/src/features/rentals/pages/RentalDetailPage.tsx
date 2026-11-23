import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { rentals as rentalsService, catalog } from '@/services';
import type { RentalBooking, Listing, QcCheck } from '@/shared/types';
import { Badge, Button, ErrorState, Skeleton } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { RentalStatusTimeline } from '../components/RentalStatusTimeline';
import { RentalDuesPanel } from '../components/RentalDuesPanel';
import { RentalQcCard } from '../components/RentalQcCard';
import { ArrowLeft, CheckCircle2, PackageCheck } from 'lucide-react';
import { useUIStore } from '@/stores/ui.store';

const QC_STAGES_ORDER: QcCheck['stage'][] = [
  'pre-delivery',
  'post-delivery',
  'pre-pickup',
  'post-pickup',
];

export const RentalDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useUIStore();

  const [booking, setBooking] = useState<RentalBooking | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [closing, setClosing] = useState(false);

  const isCreated = searchParams.get('created') === 'true';

  useEffect(() => {
    if (!id) return;
    let active = true;
    rentalsService.get(id)
      .then((b) => {
        if (!active) return;
        setBooking(b);
        return catalog.getListing(b.listingId);
      })
      .then((l) => { if (active && l) setListing(l); })
      .catch(() => { if (active) setBooking(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Skeleton className="h-10 w-1/3" /><Skeleton className="h-40 w-full" /><Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-16">
        <ErrorState title="Rental Not Found" message="We could not find the requested rental booking." onRetry={() => navigate(ROUTES.RENTALS)} />
      </div>
    );
  }

  const activeStageIndex = QC_STAGES_ORDER.findIndex((stage) => !booking.qc.some((q) => q.stage === stage));
  const allQcCompleted = booking.qc.length >= 4;
  const badgeVariant = booking.status === 'closed' ? 'ok' : booking.status === 'overdue' ? 'danger' : 'warn';

  const handleCloseBooking = async () => {
    setClosing(true);
    try {
      const closed = await rentalsService.closeBooking(booking.id);
      setBooking(closed);
      addToast({ type: 'success', message: 'Rental closed and deposit settled!' });
    } catch {
      addToast({ type: 'error', message: 'Could not close booking.' });
    } finally {
      setClosing(false);
    }
  };

  return (
    <div data-testid="rental-detail-page" className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {isCreated && (
        <div className="p-4 bg-green-50 border border-ok/30 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-ok mt-0.5 shrink-0" />
          <div className="text-xs">
            <h3 className="font-medium text-ink uppercase tracking-wider">
              Rental Booked Successfully!
            </h3>
            <p className="text-muted mt-0.5">
              The 4-stage Quality Check process ensures condition and fit across your rental period.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-line gap-4">
        <div>
          <Link
            to={ROUTES.RENTALS}
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Rentals
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-light uppercase tracking-wide text-ink">
              Rental #{booking.id.slice(0, 8)}
            </h1>
            <Badge variant={badgeVariant}>{booking.status.replace('-', ' ')}</Badge>
          </div>
          <p className="text-xs text-muted mt-1 font-mono">
            {formatDate(booking.startDate)} — {formatDate(booking.endDate)} ({booking.tierDays} days)
          </p>
        </div>

        {allQcCompleted && booking.status !== 'closed' && (
          <Button
            variant="primary"
            size="sm"
            isLoading={closing}
            onClick={handleCloseBooking}
            data-testid="close-rental-btn"
          >
            <PackageCheck className="w-4 h-4 mr-1.5" /> Close & Settle Deposit
          </Button>
        )}
      </div>

      {/* Item info */}
      {listing && (
        <div className="border border-line bg-paper p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to={ROUTES.RENT_DETAIL.replace(':id', listing.id)}
              className="w-14 h-18 bg-mist overflow-hidden shrink-0 border border-line"
            >
              <img src={listing.images[0] ?? ''} alt={listing.title} className="w-full h-full object-cover" />
            </Link>
            <div className="min-w-0">
              <Link
                to={ROUTES.RENT_DETAIL.replace(':id', listing.id)}
                className="text-xs font-medium text-ink hover:underline line-clamp-1"
              >
                {listing.title}
              </Link>
              <p className="text-[11px] text-muted font-mono uppercase mt-0.5">
                Brand: {listing.brand} · Size {listing.size}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs font-mono font-medium text-ink">{formatINR(booking.rent)}</p>
            <p className="text-[11px] text-muted capitalize">{booking.delivery}</p>
          </div>
        </div>
      )}

      {/* Timeline */}
      <RentalStatusTimeline booking={booking} />

      {/* Dues & Deposit Summary */}
      <RentalDuesPanel booking={booking} onUpdate={setBooking} />

      {/* 4-Stage QC Queue */}
      <div className="space-y-4">
        <div className="pb-2 border-b border-line flex items-center justify-between">
          <h2 className="text-sm uppercase tracking-wider font-medium text-ink">
            Quality Check Protocol (4 Stages)
          </h2>
          <span className="text-xs text-muted font-mono">
            {booking.qc.length} of 4 Completed
          </span>
        </div>
        <div className="space-y-3">
          {QC_STAGES_ORDER.map((stage, idx) => (
            <RentalQcCard
              key={stage}
              booking={booking}
              stage={stage}
              stageIndex={idx}
              activeStageIndex={activeStageIndex === -1 ? 4 : activeStageIndex}
              onUpdate={setBooking}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default RentalDetailPage;

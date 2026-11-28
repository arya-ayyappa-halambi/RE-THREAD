import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { catalog, rentals as rentalsService } from '@/services';
import type { Listing } from '@/shared/types';
import { ErrorState, Skeleton, Modal } from '@/shared/ui';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { ProductGallery } from '@/features/product/components/ProductGallery';
import { AuthModal } from '@/features/auth/components/AuthModal';
import { RentBuyBox } from '../components/RentBuyBox';

export const RentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [selectedTier, setSelectedTier] = useState(0);
  const [delivery, setDelivery] = useState<'courier' | 'meetup'>('courier');
  const [startDate, setStartDate] = useState('');
  const [termsChecked, setTermsChecked] = useState(false);
  const [booking, setBooking] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    Promise.allSettled([
      catalog.getListing(id),
      rentalsService.getAvailability(id),
    ]).then(([listRes, availRes]) => {
      if (!active) return;
      if (listRes.status === 'fulfilled') setListing(listRes.value);
      if (availRes.status === 'fulfilled') setBlockedDates(availRes.value);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <Skeleton className="aspect-[3/4] w-full" />
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-10 w-full" />)}
        </div>
      </div>
    );
  }

  if (!listing || !listing.rental) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <ErrorState
          title="Listing Not Found"
          message="This rental listing may no longer be available."
          onRetry={() => navigate(ROUTES.RENT)}
        />
      </div>
    );
  }

  const { rental } = listing;
  const tier = rental.tiers[selectedTier] ?? rental.tiers[0]!;

  const handleBook = async () => {
    if (!user) { setAuthModalOpen(true); return; }
    if (!startDate) {
      addToast({ type: 'error', message: 'Please select a rental start date.' });
      return;
    }
    if (blockedDates.includes(startDate)) {
      addToast({ type: 'error', message: 'Selected date is unavailable.' });
      return;
    }
    if (!termsChecked) {
      addToast({ type: 'error', message: 'Please accept the rental terms before booking.' });
      return;
    }
    setBooking(true);
    try {
      const res = await rentalsService.book({
        listingId: listing.id,
        startDate,
        tierDays: tier.days,
        delivery,
      });
      addToast({ type: 'success', message: 'Rental booked successfully!' });
      navigate(`${ROUTES.RENTALS}/${res.id}?created=true`);
    } catch (e: unknown) {
      addToast({ type: 'error', message: e instanceof Error ? e.message : 'Could not complete booking.' });
    } finally {
      setBooking(false);
    }
  };

  return (
    <div data-testid="rent-detail-page" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">
        <ProductGallery images={listing.images} title={listing.title} type={listing.type} id={listing.id} />

        <RentBuyBox
          listing={listing}
          blockedDates={blockedDates}
          selectedTier={selectedTier}
          onSelectTier={setSelectedTier}
          delivery={delivery}
          onDeliveryChange={setDelivery}
          startDate={startDate}
          onStartDateChange={setStartDate}
          termsChecked={termsChecked}
          onTermsChange={setTermsChecked}
          isBooking={booking}
          onBook={handleBook}
          onOpenSizeChart={() => setSizeChartOpen(true)}
        />
      </div>

      {rental.sizeChart && (
        <Modal open={sizeChartOpen} onOpenChange={setSizeChartOpen} title="Size Chart">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className="text-left pb-2 text-muted font-medium">Label</th>
                <th className="text-left pb-2 text-muted font-medium">Chest (in)</th>
                <th className="text-left pb-2 text-muted font-medium">Waist (in)</th>
                <th className="text-left pb-2 text-muted font-medium">Length (in)</th>
              </tr>
            </thead>
            <tbody>
              {rental.sizeChart.map((row) => (
                <tr key={row.label} className="border-b border-line/50">
                  <td className="py-2 font-medium text-ink">{row.label}</td>
                  <td className="py-2 font-mono text-ink">{row.chest}</td>
                  <td className="py-2 font-mono text-ink">{row.waist}</td>
                  <td className="py-2 font-mono text-ink">{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
};

export default RentDetailPage;

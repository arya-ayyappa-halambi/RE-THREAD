import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { catalog, seller as sellerService } from '@/services';
import type { Listing, SellerProfile, Review } from '@/shared/types';
import { useActivityStore } from '@/stores/activity.store';
import { useCartStore } from '@/stores/cart.store';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { ErrorState, Skeleton, Button } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { GUEST_PRODUCT_VIEW_LIMIT } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { ShoppingBag } from 'lucide-react';
import { AuthModal } from '@/features/auth/components/AuthModal';
import { ProductGallery } from '../components/ProductGallery';
import { ProductBuyBox } from '../components/ProductBuyBox';
import { SellerCard } from '../components/SellerCard';
import { ProductAccordions } from '../components/ProductAccordions';
import { ReviewSection } from '../components/ReviewSection';
import { PriceBreakdownPanel } from '../components/PriceBreakdownPanel';
import { RelatedCarousel } from '../components/RelatedCarousel';
import { OccasionChips } from '../components/OccasionChips';

export const ProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [listing, setListing] = useState<Listing | null>(null);
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const { track } = useActivityStore();
  const { items: cartItems, addItem } = useCartStore();
  const { user } = useAuthStore();
  const { openCart, addToast } = useUIStore();

  useEffect(() => {
    if (!user) {
      try {
        const raw = sessionStorage.getItem('rt:guest_product_views');
        const count = raw ? parseInt(raw, 10) : 0;
        if (count >= GUEST_PRODUCT_VIEW_LIMIT) {
          setAuthModalOpen(true);
        } else {
          sessionStorage.setItem('rt:guest_product_views', String(count + 1));
        }
      } catch { /* ignore */ }
    }
  }, [user]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);

    catalog.getListing(id)
      .then(async (l) => {
        if (!active) return;
        setListing(l);
        track({ type: 'view_category', value: l.category });
        track({ type: 'view_brand', value: l.brand });
        l.occasions.forEach((o) => track({ type: 'view_occasion', value: o }));

        const [reviewData, relatedData, sellerData] = await Promise.allSettled([
          catalog.getReviews(l.id),
          catalog.relatedTo(l.id),
          sellerService.getProfile(l.sellerId),
        ]);

        if (!active) return;
        if (reviewData.status === 'fulfilled') setReviews(reviewData.value.items);
        if (relatedData.status === 'fulfilled') setRelated(relatedData.value);
        if (sellerData.status === 'fulfilled') setSellerProfile(sellerData.value);
      })
      .catch((e: { message?: string }) => {
        if (active) setError(e?.message ?? 'Product not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [id, track]);

  const inCart = cartItems.some((i) => i.listingId === id);

  const handleStickyAdd = () => {
    if (!listing || inCart) return;
    addItem({ listingId: listing.id, sellerId: listing.sellerId, price: listing.price });
    addToast({ type: 'success', message: `${listing.title} added to your bag!` });
    openCart();
  };

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-[3/4] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-24" /><Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-32" /><Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-20">
        <ErrorState
          title="Listing Not Found"
          message={error ?? 'This item may have been sold or removed.'}
          onRetry={() => navigate(ROUTES.BROWSE)}
        />
      </div>
    );
  }

  return (
    <div data-testid="product-detail-page" className="pb-24 lg:pb-0">
      <nav className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 text-[11px] font-mono uppercase tracking-wider text-muted flex items-center gap-2">
        <Link to={ROUTES.BROWSE} className="hover:text-ink transition-colors">Browse</Link>
        <span>/</span>
        <Link to={`${ROUTES.BROWSE}?category=${listing.category}`} className="hover:text-ink transition-colors capitalize">
          {listing.category}
        </Link>
        <span>/</span>
        <span className="text-ink truncate max-w-[200px]">{listing.title}</span>
      </nav>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">
        <ProductGallery images={listing.images} title={listing.title} type={listing.type} id={listing.id} />
        <div className="space-y-8">
          <ProductBuyBox listing={listing} seller={sellerProfile} />
          {listing.occasions.length > 0 && (
            <div>
              <p className="text-[11px] uppercase tracking-widest font-mono text-muted mb-2">Occasions</p>
              <OccasionChips occasions={listing.occasions} />
            </div>
          )}
          {sellerProfile && <SellerCard seller={sellerProfile} />}
          <PriceBreakdownPanel listing={listing} />
          <ProductAccordions listing={listing} />
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 mt-12">
        <ReviewSection reviews={reviews} />
        <RelatedCarousel
          listings={related.filter((l) => l.sellerId === listing.sellerId)}
          eyebrow="Same Seller"
          title="Complete the Look"
          testId="complete-the-look-carousel"
        />
        <RelatedCarousel
          listings={related.filter((l) => l.category === listing.category).slice(0, 6)}
          eyebrow="You Might Also Like"
          title="Recommended"
          testId="recommended-carousel"
        />
      </div>

      {/* Mobile sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-paper border-t border-line px-4 py-3 flex items-center justify-between gap-4 lg:hidden">
        <div className="min-w-0">
          <p className="text-[11px] text-muted uppercase tracking-wider truncate">{listing.brand}</p>
          <p className="text-sm font-mono font-medium text-ink">{formatINR(listing.price)}</p>
        </div>
        <Button
          variant="primary"
          disabled={inCart || listing.status === 'sold'}
          onClick={handleStickyAdd}
          data-testid="product-sticky-add-to-cart"
          className="shrink-0"
        >
          <ShoppingBag className="w-4 h-4 mr-2" />
          {inCart ? 'In Bag' : listing.status === 'sold' ? 'Sold Out' : 'Add to Bag'}
        </Button>
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
};

export default ProductPage;

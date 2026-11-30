import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { catalog, seller as sellerService, selling as sellingService } from '@/services';
import type { Listing, SellerProfile, Review } from '@/shared/types';
import { useActivityStore } from '@/stores/activity.store';
import { useCartStore } from '@/stores/cart.store';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { ErrorState, Skeleton, Button, ConfirmDeleteModal } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { GUEST_PRODUCT_VIEW_LIMIT } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { ShoppingBag, Edit, Trash2, ShieldCheck, Lock } from 'lucide-react';
import { AuthModal } from '@/features/auth/components/AuthModal';
import { EditListingModal } from '@/features/selling/components/EditListingModal';
import {
  isListingOwner,
  isUserAdmin,
  canUserManageListing,
} from '@/shared/lib/listingAuth';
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
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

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

  const isOwner = isListingOwner(listing, user);
  const isAdmin = isUserAdmin(user);
  const canManageListing = canUserManageListing(listing, user);

  const handleDeleteConfirm = async () => {
    if (!listing) return;

    setDeleting(true);
    try {
      await sellingService.deleteListing(listing.id);
      addToast({ type: 'info', message: `Listing "${listing.title}" has been deleted.` });
      setDeleteModalOpen(false);
      navigate(isOwner ? ROUTES.SELLER_LISTINGS : ROUTES.BROWSE);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not delete listing.';
      addToast({ type: 'error', message: msg });
    } finally {
      setDeleting(false);
    }
  };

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
    <div id="product-page" data-testid="product-detail-page" className="pb-24 lg:pb-0 scroll-mt-28">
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
        <div className="space-y-6">
          {/* Owner & Admin Management Bar */}
          {canManageListing && (
            <div
              data-testid="listing-management-banner"
              className="p-4 bg-paper border border-ink/30 shadow-none space-y-3"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  {isAdmin && !isOwner ? (
                    <span className="px-2 py-0.5 bg-ink text-paper text-[10px] font-mono uppercase tracking-widest flex items-center gap-1 font-medium">
                      <ShieldCheck className="w-3 h-3" /> Admin Moderator
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-ink text-paper text-[10px] font-mono uppercase tracking-widest flex items-center gap-1 font-medium">
                      Your Listing
                    </span>
                  )}
                  <span className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border font-medium ${
                    listing.status === 'live' ? 'border-ok text-ok bg-green-50' : 'border-line text-muted bg-mist'
                  }`}>
                    {listing.status}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditModalOpen(true)}
                    data-testid="manage-edit-listing-btn"
                    className="text-xs flex items-center gap-1.5"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit Garment</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={deleting}
                    onClick={() => setDeleteModalOpen(true)}
                    data-testid="manage-delete-listing-btn"
                    className="text-xs text-danger hover:border-danger flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-danger" />
                    <span>Delete</span>
                  </Button>
                </div>
              </div>

              {isAdmin && !isOwner && (
                <p className="text-[11px] text-muted flex items-start sm:items-center gap-1.5 font-mono pt-2 border-t border-line">
                  <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
                  <span>Admin rule: You can edit garment metadata or remove this listing. The seller's price (₹{listing.price}) is protected.</span>
                </p>
              )}
            </div>
          )}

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
      <EditListingModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        listing={listing}
        onListingUpdated={(updated) => setListing(updated)}
      />
      <ConfirmDeleteModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        itemTitle={listing.title}
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default ProductPage;

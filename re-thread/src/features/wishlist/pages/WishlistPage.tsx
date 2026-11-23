import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWishlistStore } from '@/stores/wishlist.store';
import { useCartStore } from '@/stores/cart.store';
import { useUIStore } from '@/stores/ui.store';
import { catalog } from '@/services';
import type { Listing } from '@/shared/types';
import { Price, Button, EmptyState, Skeleton } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';

const WishlistCard: React.FC<{ listing: Listing; onRemove: () => void; onMoveToCart: () => void }> = ({
  listing, onRemove, onMoveToCart,
}) => {
  const { items } = useCartStore();
  const inCart = items.some((i) => i.listingId === listing.id);
  const isSold = listing.status === 'sold' || listing.status === 'rented';
  const detailUrl = ROUTES.PRODUCT.replace(':id', listing.id);

  return (
    <div data-testid={`wishlist-card-${listing.id}`} className="group relative border border-line bg-paper">
      <button
        type="button"
        data-testid={`wishlist-remove-${listing.id}`}
        onClick={onRemove}
        aria-label={`Remove ${listing.title} from wishlist`}
        className="absolute top-2 right-2 z-10 p-1.5 bg-paper/90 text-muted hover:text-danger transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      <Link to={detailUrl} className="block aspect-[3/4] overflow-hidden bg-mist relative">
        <img
          src={listing.images[0] ?? ''}
          alt={listing.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {isSold && (
          <div className="absolute inset-0 bg-paper/70 flex items-center justify-center">
            <span className="text-xs font-mono uppercase tracking-widest text-ink font-medium px-3 py-1 bg-paper border border-line">
              Sold Out
            </span>
          </div>
        )}
      </Link>

      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-mono uppercase tracking-widest text-muted">{listing.brand}</p>
            <Link to={detailUrl} className="text-xs font-medium text-ink line-clamp-1 hover:underline">
              {listing.title}
            </Link>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <Price amount={listing.price} mrp={listing.mrp} size="sm" />
          <span className="text-[11px] text-muted">Size {listing.size}</span>
        </div>

        <Button
          variant={inCart ? 'secondary' : 'outline'}
          size="sm"
          disabled={isSold || inCart}
          onClick={onMoveToCart}
          data-testid={`wishlist-add-to-cart-${listing.id}`}
          className="w-full text-xs"
        >
          <ShoppingBag className="w-3 h-3 mr-1.5" />
          {isSold ? 'Sold Out' : inCart ? 'In Bag' : 'Move to Bag'}
        </Button>
      </div>
    </div>
  );
};

export const WishlistPage: React.FC = () => {
  const navigate = useNavigate();
  const { listingIds, removeListing } = useWishlistStore();
  const { addItem } = useCartStore();
  const { openCart, addToast } = useUIStore();
  const [listings, setListings] = useState<Map<string, Listing>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (listingIds.length === 0) { setLoading(false); return; }
    let active = true;
    setLoading(true);
    Promise.allSettled(listingIds.map((id) => catalog.getListing(id)))
      .then((results) => {
        if (!active) return;
        const map = new Map<string, Listing>();
        results.forEach((r, idx) => {
          if (r.status === 'fulfilled') map.set(listingIds[idx] ?? '', r.value);
        });
        setListings(map);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [listingIds]);

  const handleMoveToCart = (listing: Listing) => {
    addItem({ listingId: listing.id, sellerId: listing.sellerId, price: listing.price });
    addToast({ type: 'success', message: `${listing.title} added to your bag!` });
    openCart();
  };

  return (
    <div data-testid="wishlist-page" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-line mb-8 flex items-baseline justify-between">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Saved Pieces</span>
          <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-wide text-ink mt-0.5 flex items-center gap-2">
            <Heart className="w-6 h-6 stroke-[1.5]" />
            My Wishlist
          </h1>
        </div>
        {listingIds.length > 0 && (
          <span className="text-sm text-muted">{listingIds.length} saved {listingIds.length === 1 ? 'item' : 'items'}</span>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="aspect-[3/4] w-full" />)}
        </div>
      ) : listingIds.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save pre-owned pieces you love by tapping the heart on any listing."
          actionLabel="Start Browsing"
          onAction={() => navigate(ROUTES.BROWSE)}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {listingIds.map((id) => {
            const listing = listings.get(id);
            if (!listing) return (
              <div key={id} className="aspect-[3/4] bg-mist border border-line flex items-center justify-center">
                <span className="text-xs text-muted">Not available</span>
              </div>
            );
            return (
              <WishlistCard
                key={id}
                listing={listing}
                onRemove={() => removeListing(id)}
                onMoveToCart={() => handleMoveToCart(listing)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;

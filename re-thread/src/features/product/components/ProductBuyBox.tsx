import React from 'react';
import type { Listing, SellerProfile } from '@/shared/types';
import { Button, Price, Badge } from '@/shared/ui';
import { useCartStore } from '@/stores/cart.store';
import { useWishlistStore } from '@/stores/wishlist.store';
import { useUIStore } from '@/stores/ui.store';
import { PLATFORM_FEE_SALE_NO_RETURNS, PLATFORM_FEE_SALE_WITH_RETURNS } from '@/config/constants';
import { Heart, ShoppingBag, RotateCcw } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface ProductBuyBoxProps {
  listing: Listing;
  seller: SellerProfile | null;
}

export const ProductBuyBox: React.FC<ProductBuyBoxProps> = ({ listing, seller }) => {
  const { addItem, items } = useCartStore();
  const { toggleListing, hasListing } = useWishlistStore();
  const { openCart, addToast } = useUIStore();

  const inCart = items.some((i) => i.listingId === listing.id);
  const isWishlisted = hasListing(listing.id);
  const isSold = listing.status === 'sold' || listing.status === 'rented';
  const feeRate = listing.returnPolicy.enabled
    ? PLATFORM_FEE_SALE_WITH_RETURNS
    : PLATFORM_FEE_SALE_NO_RETURNS;

  const handleAddToCart = () => {
    if (isSold || inCart) return;
    addItem({ listingId: listing.id, sellerId: listing.sellerId, price: listing.price });
    addToast({ type: 'success', message: `${listing.title} added to your bag!` });
    openCart();
  };

  const discountPct = listing.mrp && listing.mrp > listing.price
    ? Math.round(((listing.mrp - listing.price) / listing.mrp) * 100)
    : 0;

  return (
    <div data-testid="product-buy-box" className="space-y-5">
      {/* Brand + Condition */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">
          {listing.brand}
        </span>
        <Badge variant={listing.condition === 'like-new' ? 'ok' : listing.condition === 'fair' ? 'warn' : 'mist'}>
          {listing.condition.replace('-', ' ')}
        </Badge>
      </div>

      {/* Title + Code */}
      <div>
        <h1 className="text-xl sm:text-2xl font-light text-ink tracking-tight leading-snug">
          {listing.title}
        </h1>
        <p className="text-xs font-mono text-muted mt-1" data-testid="product-code">
          {listing.code}
        </p>
      </div>

      {/* Price row */}
      <div className="py-4 border-y border-line">
        <Price
          amount={listing.price}
          mrp={listing.mrp && listing.mrp > listing.price ? listing.mrp : undefined}
          size="lg"
          data-testid="product-price"
        />
        {discountPct > 0 && (
          <p className="text-[11px] text-muted mt-1">
            You save {discountPct}% compared to retail MRP
          </p>
        )}
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
        <div>
          <span className="text-muted uppercase tracking-wider font-medium block mb-0.5">Size</span>
          <span className="text-ink font-medium">{listing.size}</span>
        </div>
        <div>
          <span className="text-muted uppercase tracking-wider font-medium block mb-0.5">Locality</span>
          <span className="text-ink">{listing.locality}, Bengaluru</span>
        </div>
        <div>
          <span className="text-muted uppercase tracking-wider font-medium block mb-0.5">Type</span>
          <span className="text-ink capitalize">{listing.type}</span>
        </div>
        {listing.color && (
          <div>
            <span className="text-muted uppercase tracking-wider font-medium block mb-0.5">Colour</span>
            <span className="text-ink capitalize">{listing.color}</span>
          </div>
        )}
      </div>

      {/* Return Policy */}
      <div className={cn(
        'flex items-start gap-2 px-3 py-2.5 text-xs border',
        listing.returnPolicy.enabled
          ? 'bg-green-50 border-ok/30 text-ok'
          : 'bg-mist border-line text-muted'
      )}>
        <RotateCcw className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <div>
          {listing.returnPolicy.enabled
            ? <><span className="font-medium">Returns accepted</span> within {listing.returnPolicy.windowDays} days. Platform fee reduced to {(feeRate * 100).toFixed(0)}% for this seller.</>
            : <><span className="font-medium">No returns on this item.</span> Platform fee {(feeRate * 100).toFixed(0)}%. Escalate quality issues via Support.</>
          }
        </div>
      </div>

      {/* Sold state */}
      {isSold && (
        <div className="py-3 px-4 bg-mist border border-line text-xs text-muted text-center uppercase tracking-wider font-medium">
          This item has been sold
        </div>
      )}

      {/* CTA row */}
      {!isSold && (
        <div className="flex gap-3">
          <Button
            variant="primary"
            size="lg"
            className="flex-1"
            disabled={inCart}
            onClick={handleAddToCart}
            data-testid="product-add-to-cart"
          >
            <ShoppingBag className="w-4 h-4 mr-2" />
            {inCart ? 'In Your Bag' : 'Add to Bag'}
          </Button>
          <button
            type="button"
            data-testid="product-wishlist-btn"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            onClick={() => toggleListing(listing.id)}
            className="w-12 h-14 border border-line flex items-center justify-center text-ink hover:border-ink hover:text-sale transition-colors"
          >
            <Heart className={cn('w-5 h-5', isWishlisted ? 'fill-sale text-sale' : 'fill-none')} />
          </button>
        </div>
      )}

      {seller && (
        <p className="text-[11px] text-muted text-center">
          Sold by{' '}
          <span className="font-medium text-ink">{seller.displayName}</span>
          {' '}· {seller.locality}, Bengaluru
        </p>
      )}
    </div>
  );
};


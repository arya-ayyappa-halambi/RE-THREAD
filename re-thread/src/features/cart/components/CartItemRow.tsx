import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { CartItem } from '@/stores/cart.store';
import { catalog } from '@/services';
import type { Listing } from '@/shared/types';
import { Price } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { Trash2, ExternalLink } from 'lucide-react';

interface CartItemRowProps {
  item: CartItem;
  onRemove: (id: string) => void;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({ item, onRemove }) => {
  const [listing, setListing] = useState<Listing | null>(null);

  useEffect(() => {
    let active = true;
    catalog.getListing(item.listingId).then((l) => {
      if (active) setListing(l);
    }).catch(() => {});
    return () => { active = false; };
  }, [item.listingId]);

  const detailUrl = ROUTES.PRODUCT.replace(':id', item.listingId);

  if (!listing) {
    return (
      <div className="py-3 flex gap-3 animate-pulse">
        <div className="w-16 h-20 bg-mist shrink-0" />
        <div className="flex-1 space-y-2 py-1">
          <div className="h-3 bg-mist w-3/4" />
          <div className="h-3 bg-mist w-1/2" />
        </div>
      </div>
    );
  }

  return (
    <div data-testid={`cart-item-${item.listingId}`} className="py-3 flex gap-3">
      {/* Thumbnail */}
      <Link to={detailUrl} className="shrink-0 w-16 h-20 bg-mist overflow-hidden block border border-line">
        <img
          src={listing.images[0] ?? ''}
          alt={listing.title}
          className="w-full h-full object-cover"
        />
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={detailUrl}
              className="text-xs font-medium text-ink hover:text-muted line-clamp-2 leading-snug"
            >
              {listing.title}
            </Link>
            <button
              type="button"
              data-testid={`cart-remove-${item.listingId}`}
              aria-label={`Remove ${listing.title} from bag`}
              onClick={() => onRemove(item.listingId)}
              className="p-1 text-muted hover:text-danger transition-colors shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] font-mono text-muted uppercase mt-0.5">{listing.brand}</p>
        </div>
        <div className="flex items-center justify-between">
          <Price amount={listing.price} size="sm" />
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <span>{listing.size}</span>
            <span>·</span>
            <span className="capitalize">{listing.condition.replace('-', ' ')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MoreFromSellerProps {
  sellerId: string;
  excludeIds: string[];
}

export const MoreFromSeller: React.FC<MoreFromSellerProps> = ({ sellerId, excludeIds }) => {
  const [items, setItems] = useState<Listing[]>([]);

  useEffect(() => {
    let active = true;
    catalog.search({ pageSize: 4 }).then((res) => {
      if (active) {
        setItems(
          res.items
            .filter((l) => l.sellerId === sellerId && !excludeIds.includes(l.id))
            .slice(0, 3)
        );
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [sellerId, excludeIds]);

  if (items.length === 0) return null;

  return (
    <div className="mt-2 mb-1 pl-0">
      <p className="text-[10px] font-mono uppercase tracking-widest text-muted mb-2">
        More from this seller
      </p>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {items.map((item) => (
          <Link
            key={item.id}
            to={ROUTES.PRODUCT.replace(':id', item.id)}
            data-testid={`cart-more-seller-${item.id}`}
            className="shrink-0 w-14 h-18 border border-line hover:border-ink transition-colors block overflow-hidden"
          >
            <img
              src={item.images[0] ?? ''}
              alt={item.title}
              className="w-14 h-[72px] object-cover"
            />
          </Link>
        ))}
        <Link
          to={`${ROUTES.BROWSE}?seller=${sellerId}`}
          className="shrink-0 w-14 h-[72px] border border-dashed border-line flex items-center justify-center hover:border-ink transition-colors"
        >
          <ExternalLink className="w-3 h-3 text-muted" />
        </Link>
      </div>
    </div>
  );
};


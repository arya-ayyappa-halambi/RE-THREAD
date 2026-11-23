import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Order, Listing, SellerProfile } from '@/shared/types';
import { catalog, seller as sellerService } from '@/services';

import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { Truck, Handshake, Store } from 'lucide-react';

export interface OrderGroupCardProps {
  group: Order['groups'][number];
}

export const OrderGroupCard: React.FC<OrderGroupCardProps> = ({ group }) => {
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => {
    let active = true;
    sellerService.getProfile(group.sellerId)
      .then((p) => { if (active) setProfile(p); })
      .catch(() => {});

    Promise.allSettled(group.listingIds.map((id) => catalog.getListing(id)))
      .then((res) => {
        if (!active) return;
        const found = res
          .filter((r): r is PromiseFulfilledResult<Listing> => r.status === 'fulfilled')
          .map((r) => r.value);
        setListings(found);
      });

    return () => { active = false; };
  }, [group.sellerId, group.listingIds]);

  return (
    <div data-testid={`order-group-${group.sellerId}`} className="border border-line bg-paper">
      <div className="px-4 py-3 bg-mist/30 border-b border-line flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-muted" />
          <Link
            to={ROUTES.SELLER_PROFILE.replace(':id', group.sellerId)}
            className="text-xs font-medium uppercase tracking-wider text-ink hover:underline"
          >
            {profile?.displayName ?? `Seller ${group.sellerId.slice(0, 8)}`}
          </Link>
          <span className="text-[11px] text-muted">({profile?.locality ?? 'Bengaluru'})</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-ink font-medium">
          {group.delivery === 'meetup' ? (
            <>
              <Handshake className="w-3.5 h-3.5 text-ok" />
              <span>Meetup</span>
            </>
          ) : (
            <>
              <Truck className="w-3.5 h-3.5 text-muted" />
              <span>Courier</span>
            </>
          )}
        </div>
      </div>

      {group.delivery === 'meetup' && group.meetup && (
        <div className="px-4 py-2.5 bg-mist/60 border-b border-line text-xs space-y-1">
          <p className="font-medium text-ink">Meetup Location: {group.meetup.place}</p>
          <p className="text-muted">Time Slot: {group.meetup.slot}</p>
        </div>
      )}

      <div className="px-4 divide-y divide-line">
        {listings.map((l) => (
          <div key={l.id} className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to={ROUTES.PRODUCT.replace(':id', l.id)}
                className="w-12 h-16 bg-mist overflow-hidden shrink-0 border border-line"
              >
                <img src={l.images[0] ?? ''} alt={l.title} className="w-full h-full object-cover" />
              </Link>
              <div className="min-w-0">
                <Link
                  to={ROUTES.PRODUCT.replace(':id', l.id)}
                  className="text-xs font-medium text-ink hover:underline line-clamp-1"
                >
                  {l.title}
                </Link>
                <p className="text-[11px] text-muted font-mono uppercase mt-0.5">
                  Size {l.size} · {l.condition}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-xs font-mono font-medium text-ink">{formatINR(l.price)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


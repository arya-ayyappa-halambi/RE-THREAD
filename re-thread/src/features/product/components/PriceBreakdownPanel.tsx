import React from 'react';
import type { Listing } from '@/shared/types';
import { formatINR } from '@/shared/lib/format';
import { COURIER_CHARGE_FLAT, COURIER_FREE_THRESHOLD } from '@/config/constants';

interface PriceBreakdownPanelProps {
  listing: Listing;
}

export const PriceBreakdownPanel: React.FC<PriceBreakdownPanelProps> = ({ listing }) => {
  const courier = listing.price >= COURIER_FREE_THRESHOLD ? 0 : COURIER_CHARGE_FLAT;
  const total = listing.price + courier;

  const rows: { label: string; value: string; muted?: boolean; bold?: boolean }[] = [
    { label: 'Item price', value: formatINR(listing.price) },
    {
      label: `Courier (${listing.price >= COURIER_FREE_THRESHOLD ? 'free over ₹999' : 'flat rate'})`,
      value: courier === 0 ? 'FREE' : formatINR(courier),
      muted: courier === 0,
    },
    { label: 'Platform fee', value: 'Covered by seller', muted: true },
    { label: 'Discount', value: '—', muted: true },
  ];

  return (
    <div data-testid="price-breakdown-panel" className="border border-line p-4 bg-mist/30">
      <h3 className="text-xs uppercase tracking-widest font-medium text-ink mb-3">
        Price Breakdown
      </h3>
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between text-xs">
            <span className={row.muted ? 'text-muted' : 'text-ink'}>{row.label}</span>
            <span className={row.muted ? 'text-muted font-mono' : 'text-ink font-mono font-medium'}>
              {row.value}
            </span>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-sm font-medium text-ink pt-3 mt-3 border-t border-line">
        <span className="uppercase tracking-wider">Estimated Total</span>
        <span className="font-mono">{formatINR(total)}</span>
      </div>
      <p className="text-[11px] text-muted mt-2">
        Final total calculated at checkout. Meetup delivery is always free.
      </p>
    </div>
  );
};


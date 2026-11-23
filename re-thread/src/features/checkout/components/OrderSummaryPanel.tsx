import React from 'react';
import type { CartItem } from '@/stores/cart.store';
import type { PriceBreakdown } from '@/shared/types';
import { Button } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { ShieldCheck, ArrowRight, Lock } from 'lucide-react';

export interface OrderSummaryPanelProps {
  items: CartItem[];
  quote: PriceBreakdown | null;
  couponApplied: { code: string; discount: number } | null;
  onPlaceOrder: () => void;
  isSubmitting: boolean;
}

export const OrderSummaryPanel: React.FC<OrderSummaryPanelProps> = ({
  items,
  quote,
  couponApplied,
  onPlaceOrder,
  isSubmitting,
}) => {
  const itemsSubtotal = quote?.items ?? items.reduce((s, i) => s + i.price, 0);
  const courierTotal = quote?.courier ?? 0;
  const discount = couponApplied?.discount ?? 0;
  const grandTotal = Math.max(0, (quote?.total ?? itemsSubtotal + courierTotal) - discount);

  return (
    <div data-testid="order-summary-panel" className="border border-line bg-paper p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <h2 className="text-sm uppercase tracking-wider font-medium text-ink">
          Order Summary
        </h2>
        <span className="text-xs text-muted font-mono">{items.length} items</span>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-muted">Items Total</span>
          <span className="font-mono text-ink">{formatINR(itemsSubtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Delivery Fees</span>
          <span className="font-mono text-ink">
            {courierTotal === 0 ? 'FREE' : formatINR(courierTotal)}
          </span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-ok">
            <span>Coupon savings ({couponApplied?.code})</span>
            <span className="font-mono">−{formatINR(discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-muted text-[11px]">
          <span>Platform Fee</span>
          <span>Covered by Seller</span>
        </div>
      </div>

      <div className="pt-3 border-t border-line flex items-baseline justify-between">
        <span className="text-sm font-medium uppercase tracking-wider text-ink">Total to Pay</span>
        <span className="text-lg font-mono font-medium text-ink" data-testid="checkout-total-price">
          {formatINR(grandTotal)}
        </span>
      </div>

      <Button
        variant="primary"
        size="lg"
        className="w-full"
        isLoading={isSubmitting}
        onClick={onPlaceOrder}
        data-testid="checkout-place-order-btn"
      >
        <span>Place Order</span>
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>

      <div className="pt-3 border-t border-line space-y-2 text-[11px] text-muted">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-ok shrink-0" />
          <span>RE-thread Trust & Quality Protection</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-muted shrink-0" />
          <span>Mock payments: No real bank deduction</span>
        </div>
      </div>
    </div>
  );
};


import React, { useState } from 'react';
import { offers } from '@/services';
import { Button } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { Tag, Check, X } from 'lucide-react';
import type { CartItem } from '@/stores/cart.store';

export interface CartCouponSectionProps {
  items: CartItem[];
  couponApplied: { code: string; discount: number } | null;
  onApplyCoupon: (applied: { code: string; discount: number } | null) => void;
}

export const CartCouponSection: React.FC<CartCouponSectionProps> = ({
  items,
  couponApplied,
  onApplyCoupon,
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [validating, setValidating] = useState(false);

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidating(true);
    setCouponError('');
    try {
      const cartRefs = items.map((i) => ({
        listingId: i.listingId,
        sellerId: i.sellerId,
        price: i.price,
      }));
      const result = await offers.validateCoupon(couponCode.trim(), cartRefs);
      if (result.valid) {
        onApplyCoupon({ code: couponCode.trim(), discount: result.discount });
        setCouponCode('');
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Invalid coupon code.';
      setCouponError(msg);
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <div className="flex-1 flex items-center border border-line bg-paper px-3 gap-2">
          <Tag className="w-3.5 h-3.5 text-muted shrink-0" />
          <input
            type="text"
            value={couponCode}
            onChange={(e) => { setCouponCode(e.target.value); setCouponError(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleValidateCoupon(); }}
            placeholder={couponApplied ? couponApplied.code : 'Coupon code'}
            disabled={!!couponApplied}
            data-testid="cart-coupon-input"
            className="flex-1 py-2 text-xs bg-transparent focus:outline-none text-ink placeholder:text-muted"
          />
          {couponApplied && (
            <button
              type="button"
              onClick={() => onApplyCoupon(null)}
              className="text-muted hover:text-danger"
              data-testid="cart-coupon-remove-btn"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        {!couponApplied && (
          <Button
            size="sm"
            variant="outline"
            isLoading={validating}
            onClick={handleValidateCoupon}
            data-testid="cart-coupon-apply-btn"
          >
            Apply
          </Button>
        )}
      </div>
      {couponApplied && (
        <p className="text-[11px] text-ok flex items-center gap-1">
          <Check className="w-3 h-3" />
          {couponApplied.code} — {formatINR(couponApplied.discount)} off applied
        </p>
      )}
      {couponError && <p className="text-[11px] text-danger">{couponError}</p>}
    </div>
  );
};

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '@/stores/cart.store';
import { Button, EmptyState } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { COURIER_CHARGE_FLAT, COURIER_FREE_THRESHOLD } from '@/config/constants';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItemRow, MoreFromSeller } from '../components/CartItemRow';
import { CartCouponSection } from '../components/CartCouponSection';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, removeItem, clearCart } = useCartStore();
  const [couponApplied, setCouponApplied] = useState<{ code: string; discount: number } | null>(null);

  const sellerGroups = items.reduce<Record<string, typeof items>>((acc, item) => {
    const key = item.sellerId;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const subtotal = items.reduce((s, i) => s + i.price, 0);
  const courier = items.length > 0
    ? (subtotal >= COURIER_FREE_THRESHOLD ? 0 : COURIER_CHARGE_FLAT * Object.keys(sellerGroups).length)
    : 0;
  const discount = couponApplied?.discount ?? 0;
  const total = Math.max(0, subtotal + courier - discount);

  return (
    <div data-testid="cart-page" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-line mb-8 flex items-baseline justify-between">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Order Review</span>
          <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-wide text-ink mt-0.5 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
            Shopping Bag ({items.length})
          </h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            data-testid="cart-page-clear-btn"
            className="text-xs text-muted hover:text-danger transition-colors font-medium"
          >
            Clear bag
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Your bag is empty"
          description="Unique pre-owned pieces sell fast. Explore newly listed verified garments across Bengaluru."
          actionLabel="Shop New Arrivals"
          onAction={() => navigate(ROUTES.BROWSE)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            {Object.entries(sellerGroups).map(([sellerId, sellerItems]) => (
              <div key={sellerId} className="border border-line bg-paper">
                <div className="px-4 py-3 bg-mist/40 border-b border-line flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-muted font-medium">
                    Seller · {sellerId.slice(0, 8)}...
                  </span>
                  <span className="text-xs text-muted">
                    {sellerItems.length} {sellerItems.length === 1 ? 'piece' : 'pieces'}
                  </span>
                </div>
                <div className="px-4 divide-y divide-line">
                  {sellerItems.map((item) => (
                    <CartItemRow key={item.listingId} item={item} onRemove={removeItem} />
                  ))}
                </div>
                <div className="px-4 pb-4">
                  <MoreFromSeller sellerId={sellerId} excludeIds={sellerItems.map((i) => i.listingId)} />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            <div className="border border-line bg-paper p-5 space-y-4">
              <h2 className="text-sm uppercase tracking-wider font-medium text-ink pb-3 border-b border-line">
                Summary
              </h2>
              <CartCouponSection
                items={items}
                couponApplied={couponApplied}
                onApplyCoupon={setCouponApplied}
              />
              <div className="space-y-2 text-xs border-t border-line pt-3">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal ({items.length} items)</span>
                  <span className="font-mono text-ink">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Courier delivery</span>
                  <span className="font-mono text-ink">{courier === 0 ? 'FREE' : formatINR(courier)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-ok">
                    <span>Coupon savings</span>
                    <span className="font-mono">−{formatINR(discount)}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between text-base font-medium border-t border-line pt-3">
                <span className="uppercase tracking-wider">Total</span>
                <span className="font-mono">{formatINR(total)}</span>
              </div>
              <p className="text-[11px] text-muted">
                {subtotal >= COURIER_FREE_THRESHOLD
                  ? '🎉 Free courier delivery applied.'
                  : `Add ${formatINR(COURIER_FREE_THRESHOLD - subtotal)} more for free courier.`}
              </p>
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={() => navigate(ROUTES.CHECKOUT)}
                data-testid="cart-page-checkout-btn"
              >
                <span>Continue to Checkout</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;


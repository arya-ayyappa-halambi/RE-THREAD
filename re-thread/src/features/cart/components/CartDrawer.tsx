import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '@/stores/cart.store';
import { useUIStore } from '@/stores/ui.store';
import { Drawer, Button } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { COURIER_CHARGE_FLAT, COURIER_FREE_THRESHOLD } from '@/config/constants';
import { ShoppingBag } from 'lucide-react';
import { CartItemRow, MoreFromSeller } from './CartItemRow';
import { CartCouponSection } from './CartCouponSection';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const { isCartOpen, closeCart } = useUIStore();
  const { items, removeItem, clearCart } = useCartStore();
  const [couponApplied, setCouponApplied] = useState<{ code: string; discount: number } | null>(null);

  // Group items by seller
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

  const handleCheckout = () => {
    closeCart();
    navigate(ROUTES.CHECKOUT);
  };

  const footer = items.length > 0 ? (
    <div className="space-y-4">
      <CartCouponSection
        items={items}
        couponApplied={couponApplied}
        onApplyCoupon={setCouponApplied}
      />

      <div className="space-y-1.5 text-xs border-t border-line pt-3">
        <div className="flex justify-between">
          <span className="text-muted">Subtotal ({items.length} items)</span>
          <span className="font-mono text-ink">{formatINR(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Courier</span>
          <span className="font-mono text-ink">{courier === 0 ? 'FREE' : formatINR(courier)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-ok">
            <span>Coupon discount</span>
            <span className="font-mono">−{formatINR(discount)}</span>
          </div>
        )}
      </div>
      <div className="flex justify-between text-sm font-medium border-t border-line pt-3">
        <span className="uppercase tracking-wider">Total</span>
        <span className="font-mono">{formatINR(total)}</span>
      </div>
      <p className="text-[11px] text-muted">
        {subtotal >= COURIER_FREE_THRESHOLD
          ? '🎉 You qualify for free courier delivery!'
          : `Add ${formatINR(COURIER_FREE_THRESHOLD - subtotal)} more for free courier.`}
      </p>
      <Button
        variant="primary"
        size="lg"
        className="w-full"
        onClick={handleCheckout}
        data-testid="cart-checkout-btn"
      >
        Continue to Checkout
      </Button>
    </div>
  ) : null;

  return (
    <Drawer
      open={isCartOpen}
      onOpenChange={(open) => { if (!open) closeCart(); }}
      title={`Your Bag (${items.length})`}
      footer={footer}
      data-testid="cart-drawer"
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <ShoppingBag className="h-10 w-10 stroke-[1.2] mb-3 text-muted" />
          <p className="text-sm font-medium uppercase tracking-wider text-ink mb-1">Your bag is empty</p>
          <p className="text-xs text-muted mb-6">
            Unique pre-owned pieces sell fast. Start browsing fresh seller drops.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => { closeCart(); navigate(ROUTES.BROWSE); }}
            data-testid="cart-empty-browse-btn"
          >
            Shop New Arrivals
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex justify-between items-center pb-2 border-b border-line">
            <span className="text-xs uppercase tracking-wider text-muted font-medium">
              {Object.keys(sellerGroups).length} {Object.keys(sellerGroups).length === 1 ? 'Seller' : 'Sellers'}
            </span>
            <button
              type="button"
              onClick={clearCart}
              data-testid="cart-clear-all-btn"
              className="text-xs text-muted hover:text-danger transition-colors"
            >
              Clear all
            </button>
          </div>

          {Object.entries(sellerGroups).map(([sellerId, sellerItems]) => (
            <div key={sellerId} className="border border-line mb-3">
              <div className="px-3 py-2 bg-mist/40 border-b border-line">
                <span className="text-[10px] font-mono uppercase tracking-widest text-muted">
                  Seller · {sellerId.slice(0, 8)}...
                </span>
              </div>
              <div className="px-3 divide-y divide-line">
                {sellerItems.map((item) => (
                  <CartItemRow key={item.listingId} item={item} onRemove={removeItem} />
                ))}
              </div>
              <div className="px-3 pb-3">
                <MoreFromSeller
                  sellerId={sellerId}
                  excludeIds={sellerItems.map((i) => i.listingId)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
};

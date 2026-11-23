import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { orders as ordersService } from '@/services';
import type { Address, PriceBreakdown } from '@/shared/types';
import type { DeliveryChoice } from '@/services/contracts/orders.contract';
import { EmptyState, Button } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { COURIER_FREE_THRESHOLD } from '@/config/constants';
import { AddressForm } from '../components/AddressForm';
import { SellerDeliveryGroup } from '../components/SellerDeliveryGroup';
import { PaymentMethodSelector } from '../components/PaymentMethodSelector';
import { OrderSummaryPanel } from '../components/OrderSummaryPanel';
import { AuthModal } from '@/features/auth/components/AuthModal';
import { LogIn } from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quote, setQuote] = useState<PriceBreakdown | null>(null);

  const [address, setAddress] = useState<Address>(() => ({
    name: user?.name ?? 'Aarav Patel',
    phone: user?.phone ?? '+91 98450 12345',
    line1: 'Flat 402, Green Glen Layout, Outer Ring Road',
    locality: user?.locality ?? 'Koramangala',
    city: 'Bengaluru',
    pincode: '560103',
  }));

  const sellerGroups = useMemo(() => {
    return items.reduce<Record<string, typeof items>>((acc, item) => {
      const group = acc[item.sellerId] ?? [];
      group.push(item);
      acc[item.sellerId] = group;
      return acc;
    }, {});
  }, [items]);

  const [deliveryChoices, setDeliveryChoices] = useState<Record<string, DeliveryChoice>>({});
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');

  useEffect(() => {
    setDeliveryChoices((prev) => {
      const next: Record<string, DeliveryChoice> = { ...prev };
      Object.keys(sellerGroups).forEach((sellerId) => {
        if (!next[sellerId]) next[sellerId] = { sellerId, mode: 'courier' };
      });
      return next;
    });
  }, [sellerGroups]);

  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price, 0), [items]);
  const isFreeCourier = subtotal >= COURIER_FREE_THRESHOLD;

  const refreshQuote = useCallback(async () => {
    if (items.length === 0) return;
    const cartRefs = items.map((i) => ({ listingId: i.listingId, sellerId: i.sellerId }));
    const choices = Object.values(deliveryChoices);
    if (choices.length === 0) return;
    try {
      const q = await ordersService.quote(cartRefs, choices);
      setQuote(q);
    } catch {
      // fallback
    }
  }, [items, deliveryChoices]);

  useEffect(() => {
    refreshQuote();
  }, [refreshQuote]);

  const handlePlaceOrder = async () => {
    if (!user) { setAuthModalOpen(true); return; }
    if (!address.name || !address.phone || !address.line1 || !address.pincode) {
      addToast({ type: 'error', message: 'Please complete all required address fields.' });
      return;
    }
    setSubmitting(true);
    try {
      const cartRefs = items.map((i) => ({ listingId: i.listingId, sellerId: i.sellerId }));
      const order = await ordersService.placeOrder({
        cart: cartRefs,
        delivery: Object.values(deliveryChoices),
        address,
        payment: paymentMethod,
      });
      clearCart();
      addToast({ type: 'success', message: 'Order placed successfully!' });
      navigate(`${ROUTES.ORDERS}/${order.id}?created=true`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Could not place order.';
      addToast({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div data-testid="checkout-page" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          title="Your bag is empty"
          description="Add items from seller drops to proceed with Bengaluru delivery or pickup."
          actionLabel="Explore Catalog"
          onAction={() => navigate(ROUTES.BROWSE)}
        />
      </div>
    );
  }

  return (
    <div data-testid="checkout-page" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-line mb-8">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Step 2 of 2</span>
        <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-wide text-ink mt-0.5">
          Checkout & Delivery
        </h1>
      </div>

      {!user && (
        <div className="mb-6 p-4 border border-line bg-mist flex items-center justify-between gap-4">
          <div className="text-xs text-ink">
            <span className="font-medium">You are checking out as a guest.</span> Sign in or create an account to save order history.
          </div>
          <Button variant="outline" size="sm" onClick={() => setAuthModalOpen(true)}>
            <LogIn className="w-3.5 h-3.5 mr-1.5" /> Sign In
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <AddressForm value={address} onChange={setAddress} />

          <div className="space-y-4">
            <div className="pb-2 border-b border-line">
              <h2 className="text-sm uppercase tracking-wider font-medium text-ink">
                2. Fulfillment by Seller
              </h2>
            </div>
            {Object.entries(sellerGroups).map(([sellerId, groupItems]) => (
              <SellerDeliveryGroup
                key={sellerId}
                sellerId={sellerId}
                items={groupItems}
                choice={deliveryChoices[sellerId] ?? { sellerId, mode: 'courier' }}
                isFreeCourier={isFreeCourier}
                onChange={(c) => setDeliveryChoices((prev) => ({ ...prev, [sellerId]: c }))}
              />
            ))}
          </div>

          <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />
        </div>

        <div>
          <OrderSummaryPanel
            items={items}
            quote={quote}
            couponApplied={null}
            onPlaceOrder={handlePlaceOrder}
            isSubmitting={submitting}
          />
        </div>
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
};

export default CheckoutPage;

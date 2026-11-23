import React, { useEffect, useState } from 'react';
import type { CartItem } from '@/stores/cart.store';
import type { DeliveryChoice } from '@/services/contracts/orders.contract';
import type { SellerProfile } from '@/shared/types';
import { seller as sellerService } from '@/services';
import { formatINR } from '@/shared/lib/format';
import { COURIER_CHARGE_FLAT } from '@/config/constants';
import { Truck, Handshake, Store } from 'lucide-react';

export interface SellerDeliveryGroupProps {
  sellerId: string;
  items: CartItem[];
  choice: DeliveryChoice;
  isFreeCourier: boolean;
  onChange: (choice: DeliveryChoice) => void;
}

export const SellerDeliveryGroup: React.FC<SellerDeliveryGroupProps> = ({
  sellerId,
  items,
  choice,
  isFreeCourier,
  onChange,
}) => {
  const [profile, setProfile] = useState<SellerProfile | null>(null);

  useEffect(() => {
    let active = true;
    sellerService.getProfile(sellerId)
      .then((p) => { if (active) setProfile(p); })
      .catch(() => {});
    return () => { active = false; };
  }, [sellerId]);

  const sellerLocality = profile?.locality ?? 'Bengaluru';
  const defaultMeetupPlace = `${sellerLocality} Metro Station / Central Mall`;

  const handleModeChange = (mode: 'courier' | 'meetup') => {
    if (mode === 'meetup') {
      onChange({
        sellerId,
        mode,
        meetup: choice.meetup ?? {
          place: defaultMeetupPlace,
          slot: 'Evening (5:00 PM – 7:00 PM)',
        },
      });
    } else {
      onChange({ sellerId, mode });
    }
  };

  return (
    <div data-testid={`seller-delivery-group-${sellerId}`} className="border border-line bg-paper p-4 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-muted" />
          <span className="text-xs font-medium uppercase tracking-wider text-ink">
            {profile?.displayName ?? `Seller ${sellerId.slice(0, 8)}`}
          </span>
          <span className="text-[11px] text-muted">({sellerLocality})</span>
        </div>
        <span className="text-xs text-muted font-mono">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="space-y-2">
        <label className="block text-[11px] uppercase tracking-wider font-medium text-muted">
          Fulfillment Mode for this Seller
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Courier radio */}
          <label
            data-testid={`delivery-mode-courier-${sellerId}`}
            className={`flex items-start gap-3 p-3 border cursor-pointer transition-colors ${
              choice.mode === 'courier' ? 'border-ink bg-mist/40' : 'border-line hover:border-muted'
            }`}
          >
            <input
              type="radio"
              name={`delivery-${sellerId}`}
              value="courier"
              checked={choice.mode === 'courier'}
              onChange={() => handleModeChange('courier')}
              className="mt-0.5"
            />
            <div className="text-xs">
              <div className="flex items-center gap-1.5 font-medium text-ink">
                <Truck className="w-3.5 h-3.5" />
                <span>Courier Delivery</span>
              </div>
              <p className="text-[11px] text-muted mt-0.5">
                {isFreeCourier ? 'FREE (qualifies for free shipping)' : `${formatINR(COURIER_CHARGE_FLAT)} flat`} · 2–3 days
              </p>
            </div>
          </label>

          {/* Meetup radio */}
          <label
            data-testid={`delivery-mode-meetup-${sellerId}`}
            className={`flex items-start gap-3 p-3 border cursor-pointer transition-colors ${
              choice.mode === 'meetup' ? 'border-ink bg-mist/40' : 'border-line hover:border-muted'
            }`}
          >
            <input
              type="radio"
              name={`delivery-${sellerId}`}
              value="meetup"
              checked={choice.mode === 'meetup'}
              onChange={() => handleModeChange('meetup')}
              className="mt-0.5"
            />
            <div className="text-xs">
              <div className="flex items-center gap-1.5 font-medium text-ink">
                <Handshake className="w-3.5 h-3.5" />
                <span>Direct Meetup</span>
              </div>
              <p className="text-[11px] text-ok mt-0.5">FREE · Meet seller in {sellerLocality}</p>
            </div>
          </label>
        </div>
      </div>

      {/* Meetup options */}
      {choice.mode === 'meetup' && (
        <div className="p-3 bg-mist border border-line space-y-3 text-xs">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">
              Meetup Point in {sellerLocality} *
            </label>
            <input
              type="text"
              value={choice.meetup?.place ?? defaultMeetupPlace}
              onChange={(e) =>
                onChange({
                  ...choice,
                  meetup: { place: e.target.value, slot: choice.meetup?.slot ?? 'Evening (5:00 PM – 7:00 PM)' },
                })
              }
              placeholder={defaultMeetupPlace}
              data-testid={`meetup-place-input-${sellerId}`}
              className="w-full bg-paper border border-line p-2 text-xs text-ink focus:outline-none focus:border-ink"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">
              Preferred Time Slot *
            </label>
            <select
              value={choice.meetup?.slot ?? 'Evening (5:00 PM – 7:00 PM)'}
              onChange={(e) =>
                onChange({
                  ...choice,
                  meetup: { place: choice.meetup?.place ?? defaultMeetupPlace, slot: e.target.value },
                })
              }
              data-testid={`meetup-slot-select-${sellerId}`}
              className="w-full bg-paper border border-line p-2 text-xs text-ink focus:outline-none focus:border-ink"
            >
              <option value="Morning (10:00 AM – 12:00 PM)">Morning (10:00 AM – 12:00 PM)</option>
              <option value="Afternoon (2:00 PM – 4:00 PM)">Afternoon (2:00 PM – 4:00 PM)</option>
              <option value="Evening (5:00 PM – 7:00 PM)">Evening (5:00 PM – 7:00 PM)</option>
              <option value="Weekend Flexible">Weekend Flexible</option>
            </select>
          </div>
          <p className="text-[11px] text-muted">
            Coordinates and contact info will be unlocked on your order tracking timeline once confirmed.
          </p>
        </div>
      )}
    </div>
  );
};


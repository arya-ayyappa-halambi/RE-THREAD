import React from 'react';
import type { Address } from '@/shared/types';
import { BENGALURU_LOCALITIES } from '@/config/constants';
import { MapPin } from 'lucide-react';

export interface AddressFormProps {
  value: Address;
  onChange: (address: Address) => void;
}

export const AddressForm: React.FC<AddressFormProps> = ({ value, onChange }) => {
  const handleChange = (field: keyof Address, val: string) => {
    onChange({ ...value, [field]: val });
  };

  return (
    <div data-testid="checkout-address-form" className="space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-line">
        <MapPin className="w-4 h-4 text-ink" />
        <h2 className="text-sm uppercase tracking-wider font-medium text-ink">
          1. Delivery Address (Bengaluru)
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={value.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g. Aarav Patel"
            data-testid="checkout-address-name"
            className="w-full bg-paper border border-line p-2 text-xs text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
            Phone Number *
          </label>
          <input
            type="tel"
            required
            value={value.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="e.g. +91 98450 12345"
            data-testid="checkout-address-phone"
            className="w-full bg-paper border border-line p-2 text-xs text-ink focus:outline-none focus:border-ink"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
          Flat / House No. & Street *
        </label>
        <input
          type="text"
          required
          value={value.line1}
          onChange={(e) => handleChange('line1', e.target.value)}
          placeholder="e.g. Flat 402, Green Glen Layout, Outer Ring Road"
          data-testid="checkout-address-line1"
          className="w-full bg-paper border border-line p-2 text-xs text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
            Locality *
          </label>
          <select
            value={value.locality}
            onChange={(e) => handleChange('locality', e.target.value)}
            data-testid="checkout-address-locality"
            className="w-full bg-paper border border-line p-2 text-xs text-ink focus:outline-none focus:border-ink"
          >
            {BENGALURU_LOCALITIES.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
            City
          </label>
          <input
            type="text"
            readOnly
            value={value.city}
            data-testid="checkout-address-city"
            className="w-full bg-mist border border-line p-2 text-xs text-muted cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
            Pincode *
          </label>
          <input
            type="text"
            required
            maxLength={6}
            value={value.pincode}
            onChange={(e) => handleChange('pincode', e.target.value.replace(/\D/g, ''))}
            placeholder="e.g. 560103"
            data-testid="checkout-address-pincode"
            className="w-full bg-paper border border-line p-2 text-xs text-ink focus:outline-none focus:border-ink font-mono"
          />
        </div>
      </div>
    </div>
  );
};


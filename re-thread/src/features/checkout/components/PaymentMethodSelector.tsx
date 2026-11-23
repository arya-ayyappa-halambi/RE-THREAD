import React, { useState } from 'react';
import { CreditCard, Smartphone, Banknote } from 'lucide-react';

export interface PaymentMethodSelectorProps {
  value: 'upi' | 'card' | 'cod';
  onChange: (method: 'upi' | 'card' | 'cod') => void;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({ value, onChange }) => {
  const [upiId, setUpiId] = useState('aarav@okaxis');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');

  return (
    <div data-testid="payment-method-selector" className="space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-line">
        <CreditCard className="w-4 h-4 text-ink" />
        <h2 className="text-sm uppercase tracking-wider font-medium text-ink">
          3. Payment Method (Mocked)
        </h2>
      </div>

      <div className="space-y-3">
        {/* UPI */}
        <label
          data-testid="payment-method-upi"
          className={`block border p-3 cursor-pointer transition-colors ${
            value === 'upi' ? 'border-ink bg-mist/30' : 'border-line hover:border-muted'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <input
                type="radio"
                name="paymentMethod"
                value="upi"
                checked={value === 'upi'}
                onChange={() => onChange('upi')}
                className="mt-0.5"
              />
              <div>
                <span className="text-xs font-medium text-ink flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5" />
                  UPI (Instant Transfer)
                </span>
                <p className="text-[11px] text-muted">GPay, PhonePe, Paytm, or virtual UPI ID</p>
              </div>
            </div>
            <span className="text-[10px] font-mono uppercase bg-mist px-2 py-0.5 border border-line">
              Recommended
            </span>
          </div>

          {value === 'upi' && (
            <div className="mt-3 pt-3 border-t border-line">
              <label className="block text-[11px] text-muted uppercase tracking-wider mb-1">
                UPI ID (Mock VPA)
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="username@bank"
                data-testid="payment-upi-input"
                className="w-full bg-paper border border-line p-2 text-xs text-ink focus:outline-none focus:border-ink font-mono"
              />
            </div>
          )}
        </label>

        {/* Card */}
        <label
          data-testid="payment-method-card"
          className={`block border p-3 cursor-pointer transition-colors ${
            value === 'card' ? 'border-ink bg-mist/30' : 'border-line hover:border-muted'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <input
              type="radio"
              name="paymentMethod"
              value="card"
              checked={value === 'card'}
              onChange={() => onChange('card')}
              className="mt-0.5"
            />
            <div>
              <span className="text-xs font-medium text-ink flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" />
                Credit or Debit Card
              </span>
              <p className="text-[11px] text-muted">Visa, Mastercard, RuPay, Amex</p>
            </div>
          </div>

          {value === 'card' && (
            <div className="mt-3 pt-3 border-t border-line grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-[11px] text-muted uppercase tracking-wider mb-1">
                  Card Number (Demo)
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  data-testid="payment-card-input"
                  className="w-full bg-paper border border-line p-2 text-xs text-ink focus:outline-none focus:border-ink font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-muted uppercase tracking-wider mb-1">
                  Expiry
                </label>
                <input
                  type="text"
                  defaultValue="12/28"
                  className="w-full bg-paper border border-line p-2 text-xs text-ink font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-muted uppercase tracking-wider mb-1">
                  CVV
                </label>
                <input
                  type="password"
                  defaultValue="888"
                  maxLength={4}
                  className="w-full bg-paper border border-line p-2 text-xs text-ink font-mono"
                />
              </div>
            </div>
          )}
        </label>

        {/* COD */}
        <label
          data-testid="payment-method-cod"
          className={`block border p-3 cursor-pointer transition-colors ${
            value === 'cod' ? 'border-ink bg-mist/30' : 'border-line hover:border-muted'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <input
              type="radio"
              name="paymentMethod"
              value="cod"
              checked={value === 'cod'}
              onChange={() => onChange('cod')}
              className="mt-0.5"
            />
            <div>
              <span className="text-xs font-medium text-ink flex items-center gap-1.5">
                <Banknote className="w-3.5 h-3.5" />
                Cash on Delivery / Meetup
              </span>
              <p className="text-[11px] text-muted">Pay in cash or UPI scan when receiving items</p>
            </div>
          </div>
        </label>
      </div>
    </div>
  );
};


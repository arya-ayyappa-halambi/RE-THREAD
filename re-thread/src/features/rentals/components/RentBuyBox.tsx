import React from 'react';
import type { Listing } from '@/shared/types';
import { Button, Badge } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { COURIER_CHARGE_FLAT } from '@/config/constants';
import { ShieldCheck, Truck, Handshake, AlertTriangle, Info } from 'lucide-react';

export interface RentBuyBoxProps {
  listing: Listing;
  blockedDates: string[];
  selectedTier: number;
  onSelectTier: (tierIndex: number) => void;
  delivery: 'courier' | 'meetup';
  onDeliveryChange: (delivery: 'courier' | 'meetup') => void;
  startDate: string;
  onStartDateChange: (date: string) => void;
  termsChecked: boolean;
  onTermsChange: (checked: boolean) => void;
  isBooking: boolean;
  onBook: () => void;
  onOpenSizeChart: () => void;
}

export const RentBuyBox: React.FC<RentBuyBoxProps> = ({
  listing,
  blockedDates,
  selectedTier,
  onSelectTier,
  delivery,
  onDeliveryChange,
  startDate,
  onStartDateChange,
  termsChecked,
  onTermsChange,
  isBooking,
  onBook,
  onOpenSizeChart,
}) => {
  const rental = listing.rental!;
  const tier = rental.tiers[selectedTier] ?? rental.tiers[0]!;
  const courierFee = delivery === 'courier' ? COURIER_CHARGE_FLAT : 0;
  const totalCost = tier.price + courierFee + rental.securityDeposit;
  const isDateBlocked = startDate ? blockedDates.includes(startDate) : false;

  return (
    <div data-testid="rent-buy-box" className="space-y-6">
      <div>
        <p className="text-[11px] font-mono uppercase tracking-widest text-muted">{listing.brand}</p>
        <h1 className="text-xl sm:text-2xl font-light text-ink tracking-tight leading-snug mt-1">{listing.title}</h1>
        <p className="text-xs font-mono text-muted mt-1">{listing.code}</p>
      </div>

      {/* Tier selector */}
      <div>
        <p className="text-xs uppercase tracking-wider font-medium text-muted mb-2">Select Duration</p>
        <div className="grid grid-cols-3 gap-3">
          {rental.tiers.map((t, i) => (
            <button
              key={t.days}
              type="button"
              data-testid={`tier-btn-${t.days}`}
              onClick={() => onSelectTier(i)}
              className={`p-3 border text-center transition-colors ${selectedTier === i ? 'border-ink bg-ink text-paper' : 'border-line hover:border-muted'}`}
            >
              <p className="text-sm font-mono font-medium">{formatINR(t.price)}</p>
              <p className={`text-[11px] mt-0.5 ${selectedTier === i ? 'text-paper/70' : 'text-muted'}`}>{t.days} days</p>
            </button>
          ))}
        </div>
      </div>

      {/* Date picker */}
      <div>
        <label className="block text-xs uppercase tracking-wider font-medium text-muted mb-2">Start Date *</label>
        <input
          type="date"
          value={startDate}
          min={new Date().toISOString().slice(0, 10)}
          onChange={(e) => onStartDateChange(e.target.value)}
          data-testid="rental-start-date"
          className="w-full bg-paper border border-line p-2.5 text-xs text-ink focus:outline-none focus:border-ink font-mono"
        />
        {isDateBlocked && (
          <p className="text-[11px] text-danger mt-1 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> This date is already booked. Please choose an alternative start date.
          </p>
        )}
      </div>

      {/* Deposit + Late fee */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="p-3 bg-mist border border-line">
          <p className="text-muted uppercase tracking-wider font-medium">Security Deposit</p>
          <p className="text-ink font-mono font-medium text-sm mt-1">{formatINR(rental.securityDeposit)}</p>
          <p className="text-[11px] text-muted mt-0.5">Fully refundable</p>
        </div>
        <div className="p-3 bg-mist border border-line">
          <p className="text-warn uppercase tracking-wider font-medium text-[11px]">Late Fee / Day</p>
          <p className="text-ink font-mono font-medium text-sm mt-1">{formatINR(rental.lateFeePerDay)}</p>
          <p className="text-[11px] text-muted mt-0.5">Charged after end date</p>
        </div>
      </div>

      {/* Delivery mode */}
      <div>
        <p className="text-xs uppercase tracking-wider font-medium text-muted mb-2">Delivery Mode</p>
        <div className="grid grid-cols-2 gap-3">
          {(['courier', 'meetup'] as const).filter((m) => rental.deliveryModes.includes(m)).map((m) => (
            <label
              key={m}
              data-testid={`rental-delivery-${m}`}
              className={`flex items-center gap-2.5 p-3 border cursor-pointer transition-colors ${
                delivery === m ? 'border-ink bg-mist/40' : 'border-line hover:border-muted'
              }`}
            >
              <input
                type="radio"
                name="delivery"
                value={m}
                checked={delivery === m}
                onChange={() => onDeliveryChange(m)}
              />
              {m === 'courier' ? (
                <span className="flex items-center gap-1.5 text-xs text-ink">
                  <Truck className="w-3.5 h-3.5" /> Courier {formatINR(COURIER_CHARGE_FLAT)}
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-xs text-ok">
                  <Handshake className="w-3.5 h-3.5" /> Meetup FREE
                </span>
              )}
            </label>
          ))}
        </div>
      </div>

      {/* Badges & Size chart */}
      <div className="flex items-center gap-3 flex-wrap">
        <Badge variant="ok"><ShieldCheck className="w-3 h-3 mr-1" />Ironed & Cleaned</Badge>
        {rental.sizeChart && (
          <button
            type="button"
            onClick={onOpenSizeChart}
            data-testid="size-chart-btn"
            className="text-xs underline text-muted hover:text-ink flex items-center gap-1"
          >
            <Info className="w-3 h-3" /> Size Chart
          </button>
        )}
      </div>

      {/* Cost breakdown */}
      <div className="border border-line p-4 space-y-2 text-xs">
        <h3 className="text-xs uppercase tracking-wider font-medium text-ink pb-2 border-b border-line">Cost Breakdown</h3>
        <div className="flex justify-between"><span className="text-muted">Rent ({tier.days} days)</span><span className="font-mono">{formatINR(tier.price)}</span></div>
        <div className="flex justify-between"><span className="text-muted">Delivery</span><span className="font-mono">{delivery === 'meetup' ? 'FREE' : formatINR(COURIER_CHARGE_FLAT)}</span></div>
        <div className="flex justify-between"><span className="text-muted">Security Deposit</span><span className="font-mono">{formatINR(rental.securityDeposit)}</span></div>
        <div className="flex justify-between font-medium text-sm border-t border-line pt-2">
          <span>Total to Pay</span><span className="font-mono">{formatINR(totalCost)}</span>
        </div>
      </div>

      {/* Terms */}
      <label className="flex items-start gap-2.5 text-xs cursor-pointer">
        <input
          type="checkbox"
          checked={termsChecked}
          onChange={(e) => onTermsChange(e.target.checked)}
          data-testid="rental-terms-checkbox"
          className="mt-0.5"
        />
        <span className="text-muted leading-relaxed">
          I agree to return the garment on time and in the same condition. I understand that late returns will incur {formatINR(rental.lateFeePerDay)}/day and that damage deductions will be applied from my deposit.
        </span>
      </label>

      <Button
        variant="primary"
        size="lg"
        className="w-full"
        isLoading={isBooking}
        disabled={isDateBlocked}
        onClick={onBook}
        data-testid="rental-book-btn"
      >
        Book Now · {formatINR(totalCost)}
      </Button>
    </div>
  );
};

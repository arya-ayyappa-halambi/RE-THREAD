import React, { useState, useEffect } from 'react';
import type { ListingDraftData } from '@/services/contracts/selling.contract';
import type { GarmentAppraisal } from '@/services/ai/vlmAppraiser';
import { formatINR } from '@/shared/lib/format';
import { ShieldCheck, Sparkles, Tag, IndianRupee } from 'lucide-react';

export interface ListingPricingStepProps {
  data: ListingDraftData;
  onChange: (fields: Partial<ListingDraftData>) => void;
  appraisal?: GarmentAppraisal | null;
}

const SALE_PRESETS = [499, 799, 999, 1499, 2499, 4999];
const RENT_PRESETS = [299, 499, 799, 1199, 1999];

export const ListingPricingStep: React.FC<ListingPricingStepProps> = ({ data, onChange, appraisal }) => {
  const isRent = data.kind === 'rent';

  // Local string state allows natural backspacing, clearing, and re-typing without snapping back
  const [priceStr, setPriceStr] = useState<string>(() => {
    if (data.price !== undefined && data.price !== null && data.price > 0) {
      return String(data.price);
    }
    if (appraisal) {
      const suggested = isRent ? appraisal.rent3DayPrice : appraisal.resalePrice;
      if (suggested > 0) return String(suggested);
    }
    return '999';
  });

  const [mrpStr, setMrpStr] = useState<string>(() => {
    if (data.mrp && data.mrp > 0) return String(data.mrp);
    if (appraisal?.mrp && appraisal.mrp > 0) return String(appraisal.mrp);
    return '';
  });

  const [depositStr, setDepositStr] = useState<string>(() => {
    if (data.securityDeposit && data.securityDeposit > 0) return String(data.securityDeposit);
    if (appraisal?.securityDeposit && appraisal.securityDeposit > 0) return String(appraisal.securityDeposit);
    return '3000';
  });

  const [lateFeeStr, setLateFeeStr] = useState<string>(() => {
    if (data.lateFeePerDay && data.lateFeePerDay > 0) return String(data.lateFeePerDay);
    return '350';
  });

  // Keep parent in sync on mount if initial data.price wasn't set yet
  useEffect(() => {
    if (!data.price || data.price <= 0) {
      const initial = Number(priceStr);
      if (initial > 0) {
        onChange({ price: initial });
      }
    }
    if (isRent && (!data.securityDeposit || data.securityDeposit <= 0)) {
      const dep = Number(depositStr);
      if (dep > 0) onChange({ securityDeposit: dep });
    }
  }, []);

  const handlePriceChange = (val: string) => {
    setPriceStr(val);
    const num = Number(val);
    if (val === '' || isNaN(num)) {
      onChange({ price: 0 });
    } else {
      onChange({ price: Math.max(0, num) });
    }
  };

  const handleMrpChange = (val: string) => {
    setMrpStr(val);
    const num = Number(val);
    if (val === '' || isNaN(num)) {
      onChange({ mrp: 0 });
    } else {
      onChange({ mrp: Math.max(0, num) });
    }
  };

  const handleDepositChange = (val: string) => {
    setDepositStr(val);
    const num = Number(val);
    if (val === '' || isNaN(num)) {
      onChange({ securityDeposit: 0 });
    } else {
      onChange({ securityDeposit: Math.max(0, num) });
    }
  };

  const handleLateFeeChange = (val: string) => {
    setLateFeeStr(val);
    const num = Number(val);
    if (val === '' || isNaN(num)) {
      onChange({ lateFeePerDay: 0 });
    } else {
      onChange({ lateFeePerDay: Math.max(0, num) });
    }
  };

  const handleSelectPreset = (preset: number) => {
    setPriceStr(String(preset));
    onChange({ price: preset });
  };

  const currentPrice = Number(priceStr) || 0;
  const currentMrp = Number(mrpStr) || 0;
  const discountPercent = currentMrp > currentPrice && currentPrice > 0
    ? Math.round(((currentMrp - currentPrice) / currentMrp) * 100)
    : 0;

  const feeRate = data.returnPolicyEnabled ?? true ? 0.08 : 0.12;
  const earningsEstimate = Math.round(currentPrice * (1 - feeRate));

  return (
    <div data-testid="listing-pricing-step" className="space-y-6">
      {appraisal && (
        <div className="p-3.5 bg-purple-50/70 border border-purple-200 text-xs rounded-sm space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-medium text-purple-900 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" /> AI Pricing & Valuation Engine
            </span>
            {appraisal.mrp > 0 && (
              <span className="font-mono text-[10px] text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
                Retail MRP: ₹{appraisal.mrp}
              </span>
            )}
          </div>
          <p className="text-[11px] text-purple-800">
            Suggested benchmark: <strong>₹{appraisal.resalePrice} resale</strong> / <strong>₹{appraisal.rent3DayPrice} 3-day rental</strong> based on second-hand market demand for {appraisal.brand || 'garment'} ({appraisal.condition}).
          </p>
          <div className="pt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectPreset(isRent ? appraisal.rent3DayPrice : appraisal.resalePrice)}
              className="px-2 py-1 bg-purple-100 hover:bg-purple-200 text-purple-900 font-mono text-[11px] rounded transition-colors flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 text-purple-700" />
              Apply Suggested Price: ₹{isRent ? appraisal.rent3DayPrice : appraisal.resalePrice}
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 pb-2 border-b border-line">
        <Tag className="w-4 h-4 text-ink" />
        <h3 className="text-xs uppercase tracking-wider font-medium text-ink">
          {isRent ? 'Rental Duration, Rates & Deposit' : 'Pricing & Commission Settings'}
        </h3>
      </div>

      {!isRent ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted font-medium mb-1">
                Original MRP (₹) <span className="normal-case text-muted font-normal">(Optional)</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 2999"
                value={mrpStr}
                onChange={(e) => handleMrpChange(e.target.value)}
                data-testid="pricing-mrp-input"
                className="w-full bg-paper border border-line p-2.5 text-xs text-ink font-mono focus:outline-none focus:border-ink"
              />
              {discountPercent > 0 && (
                <p className="text-[11px] text-ok mt-1 font-mono">
                  ✨ {discountPercent}% off retail price — highly attractive to buyers
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs uppercase tracking-wider text-muted font-medium">
                  Selling Price (₹) *
                </label>
                <span className="text-[10px] font-mono text-muted">Fully editable</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
                  <IndianRupee className="w-3.5 h-3.5 text-ink" />
                </div>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Enter your price"
                  value={priceStr}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  data-testid="pricing-price-input"
                  className="w-full bg-paper border border-line p-2.5 pl-8 text-sm text-ink font-mono focus:outline-none focus:border-ink font-semibold"
                />
              </div>

              {/* Quick price presets */}
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] uppercase font-mono text-muted mr-0.5">Quick:</span>
                {SALE_PRESETS.map((preset) => {
                  const isSelected = currentPrice === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`px-2 py-0.5 text-[11px] font-mono rounded-sm transition-colors border ${
                        isSelected
                          ? 'bg-ink text-paper border-ink font-medium'
                          : 'bg-paper text-muted border-line hover:border-ink hover:text-ink'
                      }`}
                    >
                      ₹{preset}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Returns policy toggle & live fee calculation */}
          <div className="border border-line bg-paper p-4 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={data.returnPolicyEnabled ?? true}
                onChange={(e) => onChange({ returnPolicyEnabled: e.target.checked })}
                data-testid="pricing-returns-toggle"
                className="mt-1"
              />
              <div className="text-xs">
                <div className="flex items-center gap-1.5 font-medium text-ink">
                  <ShieldCheck className="w-4 h-4 text-ok" />
                  <span>Accept Size & Fit Returns (3-Day Window)</span>
                </div>
                <p className="text-[11px] text-muted mt-0.5">
                  Qualifies for our <strong>8% platform fee discount</strong> (standard rate is 12%) and delivers 2.4x higher buyer conversion.
                </p>
              </div>
            </label>

            <div className="p-3 bg-mist/60 border border-line text-xs flex justify-between items-center">
              <div>
                <span className="text-muted">Estimated Seller Payout:</span>{' '}
                <span className="font-mono font-medium text-ink text-sm">{formatINR(earningsEstimate)}</span>
              </div>
              <span className="text-[11px] font-mono text-ok">
                Platform fee: {data.returnPolicyEnabled ?? true ? '8% (Discounted)' : '12%'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">
                3-Day Rent (₹) *
              </label>
              <input
                type="number"
                min="0"
                value={priceStr}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="499"
                className="w-full bg-paper border border-line p-2 text-xs font-mono font-medium"
              />
              <div className="mt-1.5 flex flex-wrap gap-1">
                {RENT_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleSelectPreset(p)}
                    className={`px-1.5 py-0.5 text-[10px] font-mono rounded-sm border ${
                      currentPrice === p ? 'bg-ink text-paper border-ink' : 'border-line text-muted hover:border-ink'
                    }`}
                  >
                    ₹{p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">
                Security Deposit (₹)
              </label>
              <input
                type="number"
                min="0"
                value={depositStr}
                onChange={(e) => handleDepositChange(e.target.value)}
                placeholder="3000"
                className="w-full bg-paper border border-line p-2 text-xs font-mono"
              />
              <span className="text-[10px] text-muted">100% refundable upon return</span>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">
                Late Fee / Day (₹)
              </label>
              <input
                type="number"
                min="0"
                value={lateFeeStr}
                onChange={(e) => handleLateFeeChange(e.target.value)}
                placeholder="350"
                className="w-full bg-paper border border-line p-2 text-xs font-mono"
              />
              <span className="text-[10px] text-muted">Billed per 24h overdue</span>
            </div>
          </div>

          <div className="p-4 border border-line bg-mist space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={data.ironedConfirmed ?? true}
                onChange={(e) => onChange({ ironedConfirmed: e.target.checked, cleanedConfirmed: e.target.checked })}
                data-testid="pricing-ironed-check"
              />
              <span className="font-medium text-ink flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-ok" />
                I confirm garment will be thoroughly cleaned & ironed before dispatch.
              </span>
            </label>
            <p className="text-[11px] text-muted pl-5">
              Required for all rentals. 15% platform commission applies on completed rental booking fees.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import type { ListingDraftData } from '@/services/contracts/selling.contract';
import type { GarmentAppraisal } from '@/services/ai/vlmAppraiser';
import { formatINR } from '@/shared/lib/format';
import { ShieldCheck, Sparkles, Tag } from 'lucide-react';

export interface ListingPricingStepProps {
  data: ListingDraftData;
  onChange: (fields: Partial<ListingDraftData>) => void;
  appraisal?: GarmentAppraisal | null;
}

export const ListingPricingStep: React.FC<ListingPricingStepProps> = ({ data, onChange, appraisal }) => {
  const isRent = data.kind === 'rent';
  const price = data.price && data.price > 0 ? data.price : 999;
  const feeRate = data.returnPolicyEnabled ? 0.08 : 0.12;
  const earningsEstimate = Math.round(price * (1 - feeRate));

  return (
    <div data-testid="listing-pricing-step" className="space-y-6">
      {appraisal && (
        <div className="p-3 bg-purple-50/70 border border-purple-200 text-xs rounded-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-purple-900 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" /> AI Pricing & Valuation Engine
            </span>
            <span className="font-mono text-[10px] text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
              MRP Est: ₹{appraisal.mrp}
            </span>
          </div>
          <p className="text-[11px] text-purple-800">
            Suggested benchmark: ₹{appraisal.resalePrice} resale / ₹{appraisal.rent3DayPrice} 3-day rental based on second-hand market demand for {appraisal.brand} ({appraisal.condition}).
          </p>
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
                Original MRP (₹) <span className="normal-case text-muted font-normal">(Optional — only if discounted)</span>
              </label>
              <input
                type="number"
                placeholder="Leave blank if selling at original price"
                value={data.mrp && data.mrp > 0 ? data.mrp : ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Number(e.target.value);
                  onChange({ mrp: val });
                }}
                data-testid="pricing-mrp-input"
                className="w-full bg-paper border border-line p-2.5 text-xs text-ink font-mono focus:outline-none focus:border-ink"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted font-medium mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => onChange({ price: Number(e.target.value) })}
                data-testid="pricing-price-input"
                className="w-full bg-paper border border-line p-2.5 text-xs text-ink font-mono focus:outline-none focus:border-ink font-medium"
              />
            </div>
          </div>

          {/* Returns policy toggle */}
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
                <span className="text-muted">Estimated Payout:</span>{' '}
                <span className="font-mono font-medium text-ink">{formatINR(earningsEstimate)}</span>
              </div>
              <span className="text-[11px] font-mono text-ok">
                Platform fee: {data.returnPolicyEnabled ? '8% (Discounted)' : '12%'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">3-Day Rent (₹)</label>
              <input
                type="number"
                defaultValue={price}
                onChange={(e) => onChange({ price: Number(e.target.value) })}
                className="w-full bg-paper border border-line p-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Security Deposit (₹)</label>
              <input
                type="number"
                defaultValue={data.securityDeposit ?? 4000}
                onChange={(e) => onChange({ securityDeposit: Number(e.target.value) })}
                className="w-full bg-paper border border-line p-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Late Fee / Day (₹)</label>
              <input
                type="number"
                defaultValue={data.lateFeePerDay ?? 350}
                onChange={(e) => onChange({ lateFeePerDay: Number(e.target.value) })}
                className="w-full bg-paper border border-line p-2 text-xs font-mono"
              />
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

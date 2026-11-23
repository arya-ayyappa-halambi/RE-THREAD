import React from 'react';
import type { ListingDraftData } from '@/services/contracts/selling.contract';

export interface ListingDetailsStepProps {
  data: ListingDraftData;
  onChange: (fields: Partial<ListingDraftData>) => void;
}

export const ListingDetailsStep: React.FC<ListingDetailsStepProps> = ({ data, onChange }) => {
  return (
    <div data-testid="listing-details-step" className="space-y-4 text-xs">
      <div>
        <label className="block text-[11px] uppercase tracking-wider text-muted font-medium mb-1">
          Listing Title *
        </label>
        <input
          type="text"
          value={data.title ?? ''}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="e.g. Sabyasachi Velvet Lehenga or FabIndia Silk Kurta"
          data-testid="listing-title-input"
          className="w-full bg-paper border border-line p-2.5 text-xs text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Brand *</label>
          <input
            type="text"
            value={data.brand ?? ''}
            onChange={(e) => onChange({ brand: e.target.value })}
            placeholder="e.g. FabIndia, Zara"
            className="w-full border border-line p-2 text-ink bg-paper"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Size *</label>
          <select
            value={data.size ?? 'M'}
            onChange={(e) => onChange({ size: e.target.value })}
            className="w-full border border-line p-2 bg-paper text-ink"
          >
            {['XS', 'S', 'M', 'L', 'XL', 'Free Size'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Condition *</label>
          <select
            value={data.condition ?? 'like-new'}
            onChange={(e) => onChange({ condition: e.target.value })}
            className="w-full border border-line p-2 bg-paper text-ink"
          >
            <option value="like-new">Like New (Flawless)</option>
            <option value="good">Gently Used / Good</option>
            <option value="fair">Fair (Minor Signs of Wear)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Color *</label>
          <input
            type="text"
            value={data.color ?? ''}
            onChange={(e) => onChange({ color: e.target.value })}
            placeholder="e.g. Indigo Blue"
            className="w-full border border-line p-2 text-ink bg-paper"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Fabric / Material</label>
          <input
            type="text"
            value={data.fabric ?? ''}
            onChange={(e) => onChange({ fabric: e.target.value })}
            placeholder="e.g. 100% Cotton, Raw Silk"
            className="w-full border border-line p-2 text-ink bg-paper"
          />
        </div>
      </div>
    </div>
  );
};

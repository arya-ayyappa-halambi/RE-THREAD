import React from 'react';
import type { ListingDraftData } from '@/services/contracts/selling.contract';
import type { GarmentAppraisal } from '@/services/ai/vlmAppraiser';
import type { Category, ClothingType } from '@/shared/types';
import { Sparkles, Check, AlertCircle } from 'lucide-react';

export interface ListingDetailsStepProps {
  data: ListingDraftData;
  onChange: (fields: Partial<ListingDraftData>) => void;
  appraisal?: GarmentAppraisal | null;
}

const POPULAR_BRANDS = [
  'FabIndia',
  'Zara',
  'H&M',
  'Manyavar',
  'Raymond',
  "Levi's",
  'Nike',
  'Sabyasachi',
  'Raw Mango',
  'Independent Brand',
];

const CLOTHING_TYPE_OPTIONS: { value: ClothingType; label: string }[] = [
  { value: 'kurta', label: 'Kurta / Kurti' },
  { value: 'saree', label: 'Saree' },
  { value: 'lehenga', label: 'Lehenga' },
  { value: 'sherwani', label: 'Sherwani' },
  { value: 'suit', label: 'Suit / Two-Piece' },
  { value: 'tuxedo', label: 'Tuxedo' },
  { value: 'jacket', label: 'Jacket / Blazer / Coat' },
  { value: 'tshirt', label: 'T-Shirt / Tee' },
  { value: 'shirt', label: 'Collared Shirt' },
  { value: 'dress', label: 'Dress' },
  { value: 'gown', label: 'Gown' },
  { value: 'sweater', label: 'Sweater / Cardigan' },
  { value: 'top', label: 'Top / Blouse / Camisole' },
  { value: 'jeans', label: 'Jeans / Denim' },
  { value: 'trousers', label: 'Trousers / Chinos' },
  { value: 'skirt', label: 'Skirt' },
  { value: 'shorts', label: 'Shorts' },
  { value: 'shoes', label: 'Shoes / Footwear' },
  { value: 'bag', label: 'Bag / Handbag' },
  { value: 'accessory', label: 'Accessory' },
];

const POPULAR_COLORS = [
  'Sky Blue',
  'Navy Blue',
  'Jet Black',
  'Ivory White',
  'Crimson Red',
  'Emerald Green',
  'Maroon Wine',
  'Mustard Yellow',
  'Charcoal Grey',
  'Pastel Pink',
  'Olive Green',
  'Beige / Tan',
];

export const ListingDetailsStep: React.FC<ListingDetailsStepProps> = ({ data, onChange, appraisal }) => {
  return (
    <div data-testid="listing-details-step" className="space-y-6 text-xs text-left">
      {/* AI Appraiser Insights Header */}
      {appraisal && (
        <div className="p-3.5 bg-purple-50/70 border border-purple-200 text-xs rounded-sm space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-medium text-purple-900 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" /> AI Visual Inspection & Attribute Extraction
            </span>
            <span className="font-mono text-[10px] text-purple-700 bg-purple-100 px-2 py-0.5 rounded font-medium">
              Condition: {appraisal.condition.toUpperCase()} · Rating: {appraisal.rating}★
            </span>
          </div>
          <p className="text-[11px] text-purple-800 leading-relaxed">
            {appraisal.reasoning}
          </p>
          <div className="text-[10px] text-purple-700 pt-0.5">
            💡 All fields below were auto-suggested from your photos. You can customize and edit every detail before publishing.
          </div>
        </div>
      )}

      {/* 1. Category & Clothing Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted font-medium mb-1">
            Department / Category *
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['women', 'men', 'unisex'] as Category[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onChange({ category: cat })}
                className={`py-2 px-2 border text-center uppercase tracking-wider text-[11px] font-medium transition-colors ${
                  data.category === cat
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-paper text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted font-medium mb-1">
            Garment Type *
          </label>
          <select
            value={data.type ?? 'shirt'}
            onChange={(e) => onChange({ type: e.target.value })}
            className="w-full border border-line p-2.5 bg-paper text-ink font-medium focus:outline-none focus:border-ink text-xs"
          >
            {CLOTHING_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Listing Title */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-[11px] uppercase tracking-wider text-muted font-medium">
            Listing Title *
          </label>
          {appraisal?.title && data.title !== appraisal.title && (
            <button
              type="button"
              onClick={() => onChange({ title: appraisal.title })}
              className="text-[10px] text-purple-700 hover:underline flex items-center gap-1 font-mono"
            >
              <Sparkles className="w-2.5 h-2.5" /> Revert to AI suggestion
            </button>
          )}
        </div>
        <input
          type="text"
          value={data.title ?? ''}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="e.g. Sky Blue Everyday Crewneck Cotton T-Shirt"
          data-testid="listing-title-input"
          className="w-full bg-paper border border-line p-2.5 text-xs text-ink focus:outline-none focus:border-ink font-medium"
        />
      </div>

      {/* 3. Brand with Quick Select Chips */}
      <div>
        <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">
          Brand / Designer *
        </label>
        <input
          type="text"
          value={data.brand ?? ''}
          onChange={(e) => onChange({ brand: e.target.value })}
          placeholder="e.g. FabIndia, Zara, or Independent Brand"
          className="w-full border border-line p-2.5 text-ink bg-paper text-xs focus:outline-none focus:border-ink font-medium mb-1.5"
        />
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] text-muted uppercase tracking-wider font-mono mr-1">Popular:</span>
          {POPULAR_BRANDS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => onChange({ brand: b })}
              className={`text-[10px] px-2 py-0.5 border rounded-sm font-mono transition-colors ${
                data.brand === b ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-muted hover:border-ink hover:text-ink'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Size & Condition */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Size *</label>
          <select
            value={data.size ?? 'M'}
            onChange={(e) => onChange({ size: e.target.value })}
            className="w-full border border-line p-2.5 bg-paper text-ink font-medium focus:outline-none focus:border-ink text-xs"
          >
            {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Condition *</label>
          <select
            value={data.condition ?? 'like-new'}
            onChange={(e) => onChange({ condition: e.target.value })}
            className="w-full border border-line p-2.5 bg-paper text-ink font-medium focus:outline-none focus:border-ink text-xs"
          >
            <option value="like-new">Like New (Pristine, no visible wear or stains)</option>
            <option value="good">Gently Used / Good (Normal wash wear, fully wearable)</option>
            <option value="fair">Fair (Minor signs of wear, disclosed blemishes)</option>
          </select>
        </div>
      </div>

      {/* 5. Identified Colors & Fabric Material */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">
            Primary Color *
          </label>
          <input
            type="text"
            value={data.color ?? ''}
            onChange={(e) => onChange({ color: e.target.value })}
            placeholder="e.g. Sky Blue or Jet Black / White"
            className="w-full border border-line p-2.5 text-ink bg-paper text-xs focus:outline-none focus:border-ink font-medium mb-1.5"
          />
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] text-muted uppercase tracking-wider font-mono mr-1">Palette:</span>
            {POPULAR_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ color: c })}
                className={`text-[10px] px-1.5 py-0.5 border rounded-sm font-mono transition-colors ${
                  data.color === c ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">
            Fabric / Material Composition *
          </label>
          <input
            type="text"
            value={data.fabric ?? ''}
            onChange={(e) => onChange({ fabric: e.target.value })}
            placeholder="e.g. 100% Breathable Combed Cotton or Handloom Silk"
            className="w-full border border-line p-2.5 text-ink bg-paper text-xs focus:outline-none focus:border-ink font-medium mb-1.5"
          />
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] text-muted uppercase tracking-wider font-mono mr-1">Quick:</span>
            {['100% Cotton', 'Cotton Blend', 'Raw Silk', 'Pure Linen', 'Denim', 'Rayon / Chiffon', 'Wool Blend'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onChange({ fabric: f })}
                className={`text-[10px] px-1.5 py-0.5 border rounded-sm font-mono transition-colors ${
                  data.fabric === f ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Stains, Defects & Wear Disclosure */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-[11px] uppercase tracking-wider text-muted font-medium flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Stains, Wear &amp; Flaws Disclosure *
          </label>
          <span className="text-[10px] font-mono text-muted">Transparent disclosure builds 5-star seller trust</span>
        </div>
        <textarea
          rows={2}
          value={data.description?.includes('Flaws/Disclosures:') ? data.description.split('Flaws/Disclosures:')[1]?.trim() : ''}
          onChange={(e) => {
            const val = e.target.value;
            const baseDesc = data.description?.split('Flaws/Disclosures:')[0]?.trim() || data.description || '';
            onChange({
              description: val ? `${baseDesc}\n\nFlaws/Disclosures: ${val}` : baseDesc,
            });
          }}
          placeholder="e.g. Flawless fabric with no stains or spots. OR: Disclosed minor surface mark on lower hem panel."
          className="w-full bg-paper border border-line p-2.5 text-xs text-ink focus:outline-none focus:border-ink"
        />
        <div className="flex items-center gap-2 mt-1.5">
          <button
            type="button"
            onClick={() => {
              const baseDesc = data.description?.split('Flaws/Disclosures:')[0]?.trim() || data.description || '';
              onChange({
                description: `${baseDesc}\n\nFlaws/Disclosures: Pristine condition. Zero stains, tears, spots, or odors.`,
              });
            }}
            className="text-[10px] px-2 py-0.5 bg-green-50 border border-green-200 text-green-800 rounded flex items-center gap-1 hover:bg-green-100 transition-colors"
          >
            <Check className="w-3 h-3 text-green-600" /> Confirm: No Stains / Flawless
          </button>
          <button
            type="button"
            onClick={() => {
              const baseDesc = data.description?.split('Flaws/Disclosures:')[0]?.trim() || data.description || '';
              onChange({
                description: `${baseDesc}\n\nFlaws/Disclosures: Minor signs of gentle wash wear. No noticeable stains.`,
              });
            }}
            className="text-[10px] px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 rounded flex items-center gap-1 hover:bg-amber-100 transition-colors"
          >
            Minor Gentle Wash Wear
          </button>
        </div>
      </div>

      {/* 7. Comprehensive Garment Description */}
      <div>
        <label className="block text-[11px] uppercase tracking-wider text-muted font-medium mb-1">
          Full Garment Story &amp; Description *
        </label>
        <textarea
          rows={3}
          value={data.description ?? ''}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Describe how it fits, when you wore it, and styling suggestions..."
          className="w-full bg-paper border border-line p-2.5 text-xs text-ink focus:outline-none focus:border-ink font-mono text-[11px] leading-relaxed"
        />
      </div>
    </div>
  );
};

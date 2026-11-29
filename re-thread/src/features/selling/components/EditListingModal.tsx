import React, { useState, useEffect } from 'react';
import type { Listing, Category, Condition, ClothingType } from '@/shared/types';
import { Modal, Button, Input, Badge } from '@/shared/ui';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { selling as sellingService } from '@/services';
import { Lock, CheckCircle2 } from 'lucide-react';

interface EditListingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing: Listing | null;
  onListingUpdated?: (updated: Listing) => void;
}

const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'women', label: "Women's Collection" },
  { value: 'men', label: "Men's Collection" },
  { value: 'unisex', label: 'Unisex Wardrobe' },
];

const CLOTHING_TYPES: { value: ClothingType; label: string }[] = [
  { value: 'shirt', label: 'Shirt' },
  { value: 'tshirt', label: 'T-Shirt' },
  { value: 'top', label: 'Top / Blouse' },
  { value: 'dress', label: 'Dress' },
  { value: 'jeans', label: 'Jeans' },
  { value: 'trousers', label: 'Trousers' },
  { value: 'shorts', label: 'Shorts' },
  { value: 'skirt', label: 'Skirt' },
  { value: 'jacket', label: 'Jacket' },
  { value: 'sweater', label: 'Sweater / Cardigan' },
  { value: 'kurta', label: 'Kurta' },
  { value: 'saree', label: 'Saree' },
  { value: 'lehenga', label: 'Lehenga' },
  { value: 'sherwani', label: 'Sherwani' },
  { value: 'suit', label: 'Suit' },
  { value: 'tuxedo', label: 'Tuxedo' },
  { value: 'gown', label: 'Gown' },
  { value: 'activewear', label: 'Activewear' },
  { value: 'shoes', label: 'Shoes' },
  { value: 'bag', label: 'Bag' },
  { value: 'accessory', label: 'Accessories' },
];

const CONDITIONS: { value: Condition; label: string }[] = [
  { value: 'like-new', label: 'Like New (Pristine)' },
  { value: 'good', label: 'Good (Gently Used)' },
  { value: 'fair', label: 'Fair (Noticeable Wear)' },
];

export const EditListingModal: React.FC<EditListingModalProps> = ({
  open,
  onOpenChange,
  listing,
  onListingUpdated,
}) => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<Category>('women');
  const [type, setType] = useState<ClothingType>('shirt');
  const [size, setSize] = useState('M');
  const [condition, setCondition] = useState<Condition>('like-new');
  const [color, setColor] = useState('');
  const [fabric, setFabric] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [mrp, setMrp] = useState<number>(0);
  const [status, setStatus] = useState<Listing['status']>('live');
  const [returnPolicyEnabled, setReturnPolicyEnabled] = useState(true);
  const [returnWindowDays, setReturnWindowDays] = useState(3);
  const [saving, setSaving] = useState(false);

  const isOwner = Boolean(
    user &&
    listing &&
    (listing.sellerId === user.id ||
      listing.sellerId === user.sellerProfileId ||
      listing.sellerId === `seller-${user.id}`)
  );
  const isAdmin = user?.role === 'admin';
  const canEditPrice = isOwner;

  useEffect(() => {
    if (listing) {
      setTitle(listing.title ?? '');
      setBrand(listing.brand ?? '');
      setCategory(listing.category ?? 'women');
      setType((listing.type as ClothingType) ?? 'shirt');
      setSize(listing.size ?? 'M');
      setCondition((listing.condition as Condition) ?? 'like-new');
      setColor(listing.color ?? '');
      setFabric(listing.fabric ?? '');
      setDescription(listing.description ?? '');
      setPrice(listing.price ?? 0);
      setMrp(listing.mrp ?? 0);
      setStatus(listing.status ?? 'live');
      setReturnPolicyEnabled(listing.returnPolicy?.enabled ?? true);
      setReturnWindowDays(listing.returnPolicy?.windowDays ?? 3);
    }
  }, [listing]);

  if (!listing) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      addToast({ type: 'error', message: 'Title is required.' });
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, any> = {
        title: title.trim(),
        brand: brand.trim(),
        category,
        type,
        size: size.trim(),
        condition,
        color: color.trim(),
        fabric: fabric.trim(),
        description: description.trim(),
        status,
        returnPolicyEnabled,
        returnWindowDays,
      };

      // Only include price and MRP if user is authorized to edit price (owner)
      if (canEditPrice) {
        payload.price = Math.max(1, Number(price) || 0);
        payload.mrp = Number(mrp) || undefined;
      }

      const updated = await sellingService.updateListing(listing.id, payload);
      addToast({ type: 'success', message: `✨ Listing "${updated.title}" updated successfully!` });
      onListingUpdated?.(updated);
      onOpenChange(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not update listing.';
      addToast({ type: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Edit Garment Listing"
      description={`Update garment details for ${listing.code}`}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
      data-testid="edit-listing-modal"
    >
      <form onSubmit={handleSubmit} className="space-y-5 pt-2">
        {/* Permission status alert */}
        {isAdmin && !isOwner && (
          <div className="p-3 bg-amber-50/80 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block uppercase tracking-wide text-[11px] text-amber-800">
                Price Locked (Admin Protection Rule)
              </span>
              As an administrator, you cannot edit another seller's listing price. You can update details, categorization, condition, status, or remove the listing.
            </div>
          </div>
        )}

        {isOwner && (
          <div className="p-2.5 bg-green-50/80 border border-green-200 text-green-900 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-ok shrink-0" />
            <span>You are the verified owner of this listing. Full editing permissions enabled.</span>
          </div>
        )}

        {/* Title */}
        <div className="space-y-1">
          <label className="text-xs font-mono uppercase tracking-wider text-muted block">
            Garment Title *
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Zara Tailored Linen Single-Breasted Blazer"
            required
            data-testid="edit-listing-title-input"
          />
        </div>

        {/* Brand & Category Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-mono uppercase tracking-wider text-muted block">
              Brand
            </label>
            <Input
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. Zara, Fabindia, H&M"
              data-testid="edit-listing-brand-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-mono uppercase tracking-wider text-muted block">
              Department
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full h-10 px-3 bg-paper border border-line text-xs uppercase tracking-wider text-ink focus:border-ink focus:outline-none"
              data-testid="edit-listing-category-select"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Type & Size Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-mono uppercase tracking-wider text-muted block">
              Garment Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ClothingType)}
              className="w-full h-10 px-3 bg-paper border border-line text-xs uppercase tracking-wider text-ink focus:border-ink focus:outline-none"
              data-testid="edit-listing-type-select"
            >
              {CLOTHING_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-mono uppercase tracking-wider text-muted block">
              Size
            </label>
            <Input
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="e.g. S, M, L, 32, Free Size"
              data-testid="edit-listing-size-input"
            />
          </div>
        </div>

        {/* Condition & Status Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-mono uppercase tracking-wider text-muted block">
              Condition
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as Condition)}
              className="w-full h-10 px-3 bg-paper border border-line text-xs uppercase tracking-wider text-ink focus:border-ink focus:outline-none"
              data-testid="edit-listing-condition-select"
            >
              {CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-mono uppercase tracking-wider text-muted block">
              Listing Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Listing['status'])}
              className="w-full h-10 px-3 bg-paper border border-line text-xs uppercase tracking-wider text-ink focus:border-ink focus:outline-none"
              data-testid="edit-listing-status-select"
            >
              <option value="live">Live (Active in Marketplace)</option>
              <option value="paused">Paused (Temporarily Hidden)</option>
              <option value="sold">Sold</option>
            </select>
          </div>
        </div>

        {/* Pricing Block */}
        <div className="p-4 border border-line bg-mist/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider font-medium text-ink flex items-center gap-1.5">
              <span>Listing Price &amp; MRP (₹)</span>
              {!canEditPrice && <Lock className="w-3.5 h-3.5 text-amber-700" />}
            </span>
            {!canEditPrice ? (
              <Badge variant="warn" size="sm">
                Protected for Seller
              </Badge>
            ) : (
              <Badge variant="ok" size="sm">
                Seller Editable
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase text-muted block">
                Selling Price (₹) {!canEditPrice && '(Read-Only)'}
              </label>
              <Input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                disabled={!canEditPrice}
                className={!canEditPrice ? 'bg-mist text-muted cursor-not-allowed select-none opacity-80' : ''}
                data-testid="edit-listing-price-input"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase text-muted block">
                Original Retail MRP (₹) {!canEditPrice && '(Read-Only)'}
              </label>
              <Input
                type="number"
                value={mrp}
                onChange={(e) => setMrp(Number(e.target.value))}
                disabled={!canEditPrice}
                className={!canEditPrice ? 'bg-mist text-muted cursor-not-allowed select-none opacity-80' : ''}
                data-testid="edit-listing-mrp-input"
              />
            </div>
          </div>
          {!canEditPrice && (
            <p className="text-[11px] text-muted italic">
              Notice: Only the seller who listed this garment can change the price.
            </p>
          )}
        </div>

        {/* Color & Fabric Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-mono uppercase tracking-wider text-muted block">
              Color
            </label>
            <Input
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="e.g. Navy Blue, Emerald Green"
              data-testid="edit-listing-color-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-mono uppercase tracking-wider text-muted block">
              Fabric
            </label>
            <Input
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              placeholder="e.g. 100% Linen, Mulberry Silk"
              data-testid="edit-listing-fabric-input"
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="text-xs font-mono uppercase tracking-wider text-muted block">
            Garment Story &amp; Details
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full p-3 bg-paper border border-line text-xs text-ink focus:border-ink focus:outline-none"
            placeholder="Describe fit, feel, styling suggestions, or care instructions..."
            data-testid="edit-listing-description-input"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-line">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={saving}
            data-testid="edit-listing-save-btn"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};

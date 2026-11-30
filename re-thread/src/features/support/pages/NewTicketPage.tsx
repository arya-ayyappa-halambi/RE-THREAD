import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { support as supportService, orders as ordersService, catalog, db } from '@/services';
import type { Order, Listing } from '@/shared/types';
import { Button } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import {
  ArrowLeft,
  Send,
  AlertTriangle,
  ShieldCheck,
  Camera,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';

const ISSUE_TYPES = [
  { value: 'size', label: 'Size Issue' }, { value: 'fit', label: 'Fit Issue' },
  { value: 'quality', label: 'Quality / Wear' }, { value: 'not-as-described', label: 'Not as Described' },
  { value: 'damaged', label: 'Damaged' }, { value: 'late-delivery', label: 'Late Delivery' },
] as const;

export const NewTicketPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [listingsMap, setListingsMap] = useState<Record<string, Listing>>({});
  const [issueType, setIssueType] = useState<typeof ISSUE_TYPES[number]['value']>('size');
  const [description, setDescription] = useState('');
  const [requestReturn, setRequestReturn] = useState(true);
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    ordersService.list().then(async (list) => {
      if (!active) return;
      setOrders(list);
      if (list.length > 0 && list[0]?.id) setSelectedOrderId(list[0].id);

      // Collect all referenced listing IDs across orders
      const allListingIds = Array.from(
        new Set(list.flatMap((o) => o.groups.flatMap((g) => g.listingIds)))
      );

      // Seed map with local listings first
      const map: Record<string, Listing> = {};
      const fallbackListings = db.get<Listing[]>('listings') ?? [];
      fallbackListings.forEach((l) => {
        map[l.id] = l;
      });

      if (allListingIds.length > 0) {
        try {
          const results = await Promise.allSettled(
            allListingIds.map((id) => catalog.getListing(id))
          );
          if (!active) return;
          results.forEach((r) => {
            if (r.status === 'fulfilled' && r.value) {
              map[r.value.id] = r.value;
            }
          });
        } catch {
          // fallback to local db
        }
      }
      if (active) setListingsMap(map);
    }).catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId);
  const selectedListingIds = selectedOrder?.groups.flatMap((g) => g.listingIds) ?? [];
  const selectedGarments = selectedListingIds
    .map((id) => listingsMap[id] ?? (db.get<Listing[]>('listings') ?? []).find((l) => l.id === id))
    .filter(Boolean) as Listing[];

  const primaryListing = selectedGarments[0];
  const isReturnPolicyEnabled = primaryListing?.returnPolicy?.enabled ?? false;
  const returnWindowDays = primaryListing?.returnPolicy?.windowDays ?? 3;
  const isSizeOrFit = issueType === 'size' || issueType === 'fit';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || description.length < 5) {
      addToast({ type: 'error', message: 'Please provide a detailed description (min 5 chars).' });
      return;
    }
    setSubmitting(true);
    try {
      const ticket = await supportService.createTicket({
        orderId: selectedOrderId || undefined,
        type: issueType,
        description,
        photos,
        requestReturn: isSizeOrFit && isReturnPolicyEnabled ? requestReturn : false,
      });
      addToast({ type: 'success', message: 'Support ticket registered.' });
      navigate(ROUTES.SUPPORT_DETAIL.replace(':id', ticket.id));
    } catch (err) {
      addToast({ type: 'error', message: err instanceof Error ? err.message : 'Could not submit ticket.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="grievance" data-testid="new-ticket-page" className="max-w-[700px] mx-auto px-4 sm:px-6 py-8 space-y-6 scroll-mt-28">
      <button
        type="button"
        onClick={() => navigate(ROUTES.SUPPORT)}
        className="flex items-center gap-1.5 text-xs text-muted hover:text-ink uppercase tracking-wider"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Tickets
      </button>

      <div>
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Buyer Protection</span>
        <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Raise a Grievance</h1>
      </div>

      <form onSubmit={handleSubmit} className="border border-line bg-paper p-6 space-y-5">
        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-muted block">Related Order</label>
          <select
            data-testid="order-select"
            value={selectedOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
            className="w-full text-xs border border-line bg-mist/30 px-3 py-2 text-ink focus:outline-none font-mono"
          >
            {orders.map((o) => {
              const itemIds = o.groups.flatMap((g) => g.listingIds);
              const items = itemIds.map(
                (id) => listingsMap[id] ?? (db.get<Listing[]>('listings') ?? []).find((l) => l.id === id)
              );
              const titles = items.map((it, idx) => it?.title || `Product #${itemIds[idx]}`);
              const titleDisplay = titles.length > 0 ? titles.join(', ') : 'Order Garment';
              const idDisplay = itemIds.length > 0 ? itemIds.join(', ') : o.id;

              return (
                <option key={o.id} value={o.id}>
                  {o.code ?? o.id} — {titleDisplay} [Product ID: {idDisplay}] (₹{o.pricing.total})
                </option>
              );
            })}
            <option value="">Direct Issue (No Order Linked)</option>
          </select>

          {/* Selected Order Garments Preview Card */}
          {selectedOrder && (
            <div className="mt-2.5 p-3 bg-mist/30 border border-line space-y-2.5" data-testid="selected-order-garments">
              <div className="flex items-center justify-between text-[11px] font-mono text-muted uppercase tracking-wider">
                <span className="flex items-center gap-1.5 font-medium text-ink">
                  <ShoppingBag className="w-3.5 h-3.5" /> Order Garments ({selectedGarments.length})
                </span>
                <span>Order Ref: {selectedOrder.code ?? selectedOrder.id}</span>
              </div>

              {selectedGarments.length > 0 ? (
                <div className="divide-y divide-line/60">
                  {selectedGarments.map((listing) => {
                    const listingUrl = (listing.kind === 'rent'
                      ? ROUTES.RENT_DETAIL.replace(':id', listing.id)
                      : ROUTES.PRODUCT.replace(':id', listing.id)) + '#content';

                    return (
                      <div key={listing.id} className="pt-2 first:pt-0 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <Link
                            to={listingUrl}
                            className="shrink-0 w-12 h-14 bg-mist border border-line overflow-hidden hover:opacity-90 transition-opacity"
                          >
                            <img
                              src={listing.images[0] || '/placeholder-garment.jpg'}
                              alt={listing.title}
                              className="w-full h-full object-cover"
                            />
                          </Link>
                          <div className="min-w-0 space-y-0.5">
                            <Link
                              to={listingUrl}
                              className="font-medium text-ink hover:underline flex items-center gap-1 truncate text-xs"
                            >
                              <span className="truncate">{listing.title}</span>
                              <ExternalLink className="w-3 h-3 text-muted shrink-0" />
                            </Link>
                            <div className="flex items-center flex-wrap gap-2 text-[11px] font-mono text-muted">
                              <span className="text-ink font-semibold">Product ID: {listing.id}</span>
                              {listing.code && (
                                <>
                                  <span>•</span>
                                  <span>Code: {listing.code}</span>
                                </>
                              )}
                              {listing.brand && (
                                <>
                                  <span>•</span>
                                  <span>{listing.brand}</span>
                                </>
                              )}
                              {listing.size && (
                                <>
                                  <span>•</span>
                                  <span>Size: {listing.size}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-mono font-medium text-ink">₹{listing.price}</div>
                          <Link
                            to={listingUrl}
                            className="text-[10px] uppercase font-mono text-ink underline tracking-wider hover:text-muted inline-flex items-center gap-0.5"
                          >
                            View Listing →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-[11px] text-muted font-mono">
                  Garment details linked to order {selectedOrder.code ?? selectedOrder.id}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-mono uppercase tracking-wider text-muted block">Issue Category</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ISSUE_TYPES.map((t) => (
              <button
                type="button"
                key={t.value}
                data-testid={`issue-type-${t.value}`}
                onClick={() => setIssueType(t.value)}
                className={`p-2 border text-left text-xs transition-colors ${
                  issueType === t.value ? 'border-ink bg-mist text-ink font-medium' : 'border-line text-muted'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {isSizeOrFit && (
          <div className="p-3 border text-xs" data-testid="return-policy-banner">
            {isReturnPolicyEnabled ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-ok">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span className="font-medium">Returns Accepted by Seller ({returnWindowDays}-day window)</span>
                </div>
                <label className="flex items-center gap-2 pt-2 border-t border-line cursor-pointer" data-testid="request-return-label">
                  <input
                    type="checkbox"
                    data-testid="request-return-checkbox"
                    checked={requestReturn}
                    onChange={(e) => setRequestReturn(e.target.checked)}
                    className="w-4 h-4 accent-ink"
                  />
                  <span className="font-medium text-ink">Request a return for this item</span>
                </label>
              </div>
            ) : (
              <div className="flex items-start gap-2 bg-warn/10 p-2 text-ink" data-testid="no-return-notice">
                <AlertTriangle className="w-4 h-4 text-warn shrink-0 mt-0.5" />
                <p className="text-[11px]">This seller does not accept returns for size/fit. You can still escalate quality issues.</p>
              </div>
            )}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-xs font-mono uppercase tracking-wider text-muted block">Grievance Details</label>
          <textarea
            data-testid="ticket-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the measurement mismatch or issue..."
            className="w-full text-xs border border-line bg-mist/20 p-2.5 text-ink focus:outline-none resize-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono uppercase tracking-wider text-muted">Evidence Photos ({photos.length}/3)</span>
            {photos.length < 3 && (
              <button
                type="button"
                onClick={() => setPhotos((p) => [...p, '/mock/kurta.jpg'])}
                className="text-[11px] text-ink underline font-mono"
              >
                + Add Photo
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {photos.map((p, i) => (
              <div key={i} className="w-14 h-14 border border-line bg-mist relative group overflow-hidden">
                <img src={p} alt="evidence" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                  className="absolute inset-0 bg-ink/70 text-paper text-[9px] opacity-0 group-hover:opacity-100 flex items-center justify-center"
                >
                  Remove
                </button>
              </div>
            ))}
            {photos.length === 0 && (
              <div className="text-xs text-muted flex items-center gap-1.5 py-1">
                <Camera className="w-4 h-4" /> <span>Attach photos showing measurements or tags.</span>
              </div>
            )}
          </div>
        </div>

        <Button type="submit" variant="primary" size="md" className="w-full" isLoading={submitting} data-testid="submit-ticket-btn">
          <Send className="w-4 h-4 mr-1.5" /> Submit Grievance
        </Button>
      </form>
    </div>
  );
};

export default NewTicketPage;

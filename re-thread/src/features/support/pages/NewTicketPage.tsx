import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { support as supportService, orders as ordersService, db } from '@/services';
import type { Order, Listing } from '@/shared/types';
import { Button } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { ArrowLeft, Send, AlertTriangle, ShieldCheck, Camera } from 'lucide-react';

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
  const [issueType, setIssueType] = useState<typeof ISSUE_TYPES[number]['value']>('size');
  const [description, setDescription] = useState('');
  const [requestReturn, setRequestReturn] = useState(true);
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    ordersService.list().then((list) => {
      setOrders(list);
      if (list.length > 0 && list[0]?.id) setSelectedOrderId(list[0].id);
    }).catch(() => {});
  }, []);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId);
  const selectedListingId = selectedOrder?.groups[0]?.listingIds[0];
  const listings = db.get<Listing[]>('listings') ?? [];
  const selectedListing = listings.find((l) => l.id === selectedListingId);
  const isReturnPolicyEnabled = selectedListing ? selectedListing.returnPolicy.enabled : false;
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
        <div className="space-y-1">
          <label className="text-xs font-mono uppercase tracking-wider text-muted block">Related Order</label>
          <select
            data-testid="order-select"
            value={selectedOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
            className="w-full text-xs border border-line bg-mist/30 px-3 py-2 text-ink focus:outline-none font-mono"
          >
            {orders.map((o) => (<option key={o.id} value={o.id}>{o.code ?? o.id} (₹{o.pricing.total})</option>))}
            <option value="">Direct Issue (No Order Linked)</option>
          </select>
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
                  <span className="font-medium">Returns Accepted by Seller ({selectedListing?.returnPolicy.windowDays ?? 3}-day window)</span>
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

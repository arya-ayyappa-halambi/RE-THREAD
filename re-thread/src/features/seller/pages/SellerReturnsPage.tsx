import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { seller as sellerService, catalog, db } from '@/services';
import type { ReturnQueueItem } from '@/services/contracts/seller.contract';
import type { Listing } from '@/shared/types';
import { Badge, Button, EmptyState, Skeleton } from '@/shared/ui';
import { formatDate } from '@/shared/lib/format';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import {
  RotateCcw,
  Check,
  X,
  Camera,
  ExternalLink,
  MessageSquare,
  AlertTriangle,
  Eye,
} from 'lucide-react';

export const SellerReturnsPage: React.FC = () => {
  const { addToast } = useUIStore();
  const [queue, setQueue] = useState<ReturnQueueItem[]>([]);
  const [listingsMap, setListingsMap] = useState<Record<string, Listing>>({});
  const [loading, setLoading] = useState(true);
  const [inspectPhoto, setInspectPhoto] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    sellerService.returnsQueue()
      .then(async (res) => {
        if (!active) return;
        setQueue(res);

        // Fetch referenced listings across returns
        const lIds = Array.from(new Set(res.map((item) => item.listingId).filter(Boolean)));
        const map: Record<string, Listing> = {};
        const fallbackListings = db.get<Listing[]>('listings') ?? [];
        fallbackListings.forEach((l) => { map[l.id] = l; });

        if (lIds.length > 0) {
          const settled = await Promise.allSettled(lIds.map((id) => catalog.getListing(id)));
          if (!active) return;
          settled.forEach((r) => {
            if (r.status === 'fulfilled' && r.value) {
              map[r.value.id] = r.value;
            }
          });
        }
        if (active) setListingsMap(map);
      })
      .catch(() => { if (active) setQueue([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleDecide = async (orderId: string, approved: boolean) => {
    try {
      await sellerService.decideReturn(orderId, {
        approved,
        reason: approved
          ? 'Evidence verified by seller: Return pickup & refund approved'
          : 'Evidence reviewed by seller: Condition matches handover description',
      });
      setQueue((prev) => prev.filter((item) => item.orderId !== orderId));
      addToast({
        type: approved ? 'success' : 'info',
        message: `Grievance/Return request ${approved ? 'approved' : 'rejected'}.`,
      });
    } catch {
      addToast({ type: 'error', message: 'Could not update return decision.' });
    }
  };

  return (
    <div data-testid="seller-returns-page" className="max-w-[1280px] mx-auto space-y-6">
      <div className="pb-4 border-b border-line">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Customer Returns & Grievances</span>
        <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Returns & Grievances Queue</h1>
        <p className="text-xs text-muted mt-1">
          Verify buyer-uploaded evidence photos, inspect reported damages or fit discrepancies, and rectify customer issues.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2].map((n) => <Skeleton key={n} className="h-36 w-full" />)}</div>
      ) : queue.length === 0 ? (
        <EmptyState
          title="No pending returns or grievances"
          description="Customer return inquiries, damage disputes, and uploaded evidence will appear here for verification."
        />
      ) : (
        <div className="space-y-5">
          {queue.map((item) => {
            const listing = listingsMap[item.listingId] ?? (db.get<Listing[]>('listings') ?? []).find((l) => l.id === item.listingId);
            const listingUrl = listing
              ? (listing.kind === 'rent'
                  ? ROUTES.RENT_DETAIL.replace(':id', listing.id)
                  : ROUTES.PRODUCT.replace(':id', listing.id)) + '#content'
              : '#';

            return (
              <div
                key={item.orderId}
                data-testid={`return-item-${item.orderId}`}
                className="border border-line bg-paper p-5 space-y-4"
              >
                {/* Header row: Order ID, status badge, date */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-line">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-medium text-ink">Order #{item.orderId}</span>
                      <Badge variant="warn" size="sm">
                        {item.type ? `Grievance: ${item.type.toUpperCase()}` : 'Return Requested'}
                      </Badge>
                      {item.ticketId && (
                        <span className="text-[10px] font-mono px-2 py-0.5 bg-mist border border-line text-muted uppercase">
                          Ticket: {item.ticketId}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted font-mono mt-0.5">
                      Requested on {formatDate(item.requestedAt)}
                    </p>
                  </div>
                  <span className="text-xs text-ok font-medium flex items-center gap-1">
                    <RotateCcw className="w-3.5 h-3.5" /> 8% Discounted Platform Fee Active
                  </span>
                </div>

                {/* Garment details: Thumbnail, Title, Product ID, Brand, Size, Price */}
                <div className="p-3 bg-mist/30 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <Link
                      to={listingUrl}
                      className="shrink-0 w-12 h-14 bg-mist border border-line overflow-hidden hover:opacity-90 transition-opacity"
                    >
                      <img
                        src={listing?.images[0] || '/placeholder-garment.jpg'}
                        alt={listing?.title || 'Garment'}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="min-w-0 space-y-0.5">
                      <Link
                        to={listingUrl}
                        className="font-medium text-ink hover:underline flex items-center gap-1 truncate text-xs"
                      >
                        <span className="truncate">{listing?.title || `Garment #${item.listingId}`}</span>
                        <ExternalLink className="w-3 h-3 text-muted shrink-0" />
                      </Link>
                      <div className="flex items-center flex-wrap gap-2 text-[11px] font-mono text-muted">
                        <span className="text-ink font-semibold">Product ID: {item.listingId}</span>
                        {listing?.code && (
                          <>
                            <span>•</span>
                            <span>Code: {listing.code}</span>
                          </>
                        )}
                        {listing?.brand && (
                          <>
                            <span>•</span>
                            <span>{listing.brand}</span>
                          </>
                        )}
                        {listing?.size && (
                          <>
                            <span>•</span>
                            <span>Size: {listing.size}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {listing?.price && <div className="font-mono font-medium text-ink">₹{listing.price}</div>}
                    <Link
                      to={listingUrl}
                      className="text-[10px] uppercase font-mono text-ink underline tracking-wider hover:text-muted inline-flex items-center gap-0.5"
                    >
                      View Listing →
                    </Link>
                  </div>
                </div>

                {/* Buyer Reason / Note */}
                <div className="p-3 bg-mist border border-line text-xs space-y-1">
                  <p className="font-medium text-ink uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-warn" /> Buyer Reported Issue / Description:
                  </p>
                  <p className="text-ink/90 leading-relaxed font-mono">{item.reason}</p>
                </div>

                {/* Buyer Evidence Photos for Seller Verification */}
                <div className="space-y-2 pt-1 border-t border-line">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono uppercase tracking-wider text-muted flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-ink" />
                      Buyer Evidence Photos ({item.photos?.length ?? 0})
                    </span>
                    <span className="text-[11px] text-muted font-mono">Click photo to zoom</span>
                  </div>

                  {item.photos && item.photos.length > 0 ? (
                    <div className="flex flex-wrap gap-2.5">
                      {item.photos.map((src, idx) => (
                        <div
                          key={idx}
                          onClick={() => setInspectPhoto(src)}
                          className="w-16 h-16 sm:w-20 sm:h-20 border border-line bg-mist overflow-hidden cursor-pointer group relative hover:opacity-90 transition-opacity"
                        >
                          <img
                            src={src}
                            alt={`Evidence photo ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-ink/60 text-paper text-[10px] opacity-0 group-hover:opacity-100 flex items-center justify-center font-mono">
                            <Eye className="w-3.5 h-3.5 mr-0.5" /> Zoom
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted font-mono bg-mist/20 p-2 border border-line">
                      No evidence photos uploaded by the buyer for this order.
                    </p>
                  )}
                </div>

                {/* Seller Actions */}
                <div className="flex items-center justify-between flex-wrap gap-3 pt-3 border-t border-line">
                  <div>
                    {item.ticketId && (
                      <Link
                        to={ROUTES.SUPPORT_DETAIL.replace(':id', item.ticketId)}
                        className="text-xs text-ink hover:underline inline-flex items-center gap-1 font-mono uppercase tracking-wider"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-muted" /> Message Buyer in Resolution Center →
                      </Link>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDecide(item.orderId, false)}
                      data-testid={`reject-return-btn-${item.orderId}`}
                    >
                      <X className="w-3.5 h-3.5 mr-1 text-danger" /> Reject Grievance
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleDecide(item.orderId, true)}
                      data-testid={`approve-return-btn-${item.orderId}`}
                    >
                      <Check className="w-3.5 h-3.5 mr-1" /> Approve & Issue Return Pickup / Refund
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal for Photo Zoom */}
      {inspectPhoto && (
        <div
          className="fixed inset-0 z-50 bg-ink/80 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setInspectPhoto(null)}
        >
          <div
            className="relative max-w-3xl max-h-[90vh] bg-paper p-3 border border-line space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-line">
              <span className="font-medium text-ink uppercase tracking-wider">Buyer Verification Photo</span>
              <button
                type="button"
                onClick={() => setInspectPhoto(null)}
                className="w-6 h-6 hover:bg-mist flex items-center justify-center"
              >
                <X className="w-4 h-4 text-ink" />
              </button>
            </div>
            <img
              src={inspectPhoto}
              alt="Buyer evidence zoomed"
              className="max-h-[75vh] w-auto mx-auto object-contain border border-line"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerReturnsPage;

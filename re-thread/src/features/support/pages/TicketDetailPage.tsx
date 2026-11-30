import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { support as supportService, orders as ordersService, catalog, db } from '@/services';
import type { Ticket, Order, Listing } from '@/shared/types';
import { Button, Badge, Skeleton } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { ArrowLeft, Send, ShieldAlert, RotateCcw, CheckCircle2, ShoppingBag, ExternalLink, Camera, Eye, X } from 'lucide-react';

export const TicketDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [linkedOrder, setLinkedOrder] = useState<Order | null>(null);
  const [orderGarments, setOrderGarments] = useState<Listing[]>([]);
  const [viewingPhoto, setViewingPhoto] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [escalating, setEscalating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let active = true;
    supportService.getTicket(id)
      .then((t) => { if (active) setTicket(t); })
      .catch((e: unknown) => {
        addToast({ type: 'error', message: e instanceof Error ? e.message : 'Ticket not found.' });
        navigate(ROUTES.SUPPORT);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, navigate, addToast]);

  useEffect(() => {
    if (!ticket?.orderId) return;
    let active = true;

    ordersService.list().then(async (allOrders) => {
      if (!active) return;
      const foundOrder =
        allOrders.find((o) => o.id === ticket.orderId || o.code === ticket.orderId) ??
        (db.get<Order[]>('orders') ?? []).find((o) => o.id === ticket.orderId || o.code === ticket.orderId);

      if (foundOrder) {
        setLinkedOrder(foundOrder);
        const itemIds = foundOrder.groups.flatMap((g) => g.listingIds);
        if (itemIds.length > 0) {
          const results = await Promise.allSettled(itemIds.map((itemId) => catalog.getListing(itemId)));
          if (!active) return;
          const garments: Listing[] = [];
          const fallbackListings = db.get<Listing[]>('listings') ?? [];
          results.forEach((r, idx) => {
            const itemId = itemIds[idx];
            if (r.status === 'fulfilled' && r.value) {
              garments.push(r.value);
            } else {
              const fb = fallbackListings.find((l) => l.id === itemId);
              if (fb) garments.push(fb);
            }
          });
          setOrderGarments(garments);
        }
      }
    }).catch(() => {});

    return () => {
      active = false;
    };
  }, [ticket?.orderId]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket || !replyText.trim()) return;
    setSending(true);
    try {
      const updated = await supportService.postMessage(ticket.id, replyText.trim());
      setTicket(updated);
      setReplyText('');
      addToast({ type: 'success', message: 'Message posted.' });
    } catch {
      addToast({ type: 'error', message: 'Could not send message.' });
    } finally {
      setSending(false);
    }
  };

  const handleEscalate = async () => {
    if (!ticket) return;
    setEscalating(true);
    try {
      const updated = await supportService.escalate(ticket.id);
      setTicket(updated);
      addToast({ type: 'success', message: 'Ticket escalated to Trust & Safety team.' });
    } catch {
      addToast({ type: 'error', message: 'Could not escalate ticket.' });
    } finally {
      setEscalating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-8 space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!ticket) return null;

  return (
    <div data-testid="ticket-detail-page" className="max-w-[800px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(ROUTES.SUPPORT)}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-ink uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Support
        </button>
        {ticket.status !== 'resolved' && ticket.status !== 'escalated' && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleEscalate}
            isLoading={escalating}
            data-testid="escalate-btn"
            className="text-danger hover:border-danger"
          >
            <ShieldAlert className="w-3.5 h-3.5 mr-1" /> Escalate to Admin
          </Button>
        )}
      </div>

      {/* Ticket Header */}
      <div className="border border-line bg-paper p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono text-muted uppercase">Ticket Reference</span>
            <h1 className="text-xl font-mono font-medium text-ink uppercase">{ticket.id}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={ticket.status === 'resolved' ? 'ok' : ticket.status === 'escalated' ? 'danger' : 'mist'}>
              {ticket.status.toUpperCase()}
            </Badge>
            <span className="text-xs px-2.5 py-0.5 bg-mist border border-line text-ink uppercase font-mono">
              {ticket.type}
            </span>
          </div>
        </div>

        {ticket.returnRequest && (
          <div className="p-3 bg-ok/5 border border-ok/30 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-ok">
              <RotateCcw className="w-4 h-4" />
              <span className="font-medium">Return Status: {ticket.returnRequest.status.toUpperCase()}</span>
            </div>
            <span className="text-[11px] text-muted font-mono">{ticket.returnRequest.reason}</span>
          </div>
        )}

        <div className="text-xs text-muted font-mono pt-1 border-t border-line flex flex-wrap gap-4">
          <span>Seller ID: {ticket.sellerId}</span>
          {ticket.orderId && <span>Order: {linkedOrder?.code ?? ticket.orderId}</span>}
          {ticket.rentalId && <span>Rental: {ticket.rentalId}</span>}
        </div>

        {/* Linked Garments with Product IDs and Direct Links */}
        {(orderGarments.length > 0 || (ticket.orderId && linkedOrder)) && (
          <div className="pt-3 border-t border-line space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted uppercase tracking-wider">
              <span className="flex items-center gap-1.5 font-medium text-ink">
                <ShoppingBag className="w-3.5 h-3.5" /> Order Garments ({orderGarments.length})
              </span>
              <span>Ref: {linkedOrder?.code ?? ticket.orderId}</span>
            </div>

            {orderGarments.length > 0 ? (
              <div className="divide-y divide-line/60 bg-mist/20 p-2.5 border border-line">
                {orderGarments.map((listing) => {
                  const listingUrl = (listing.kind === 'rent'
                    ? ROUTES.RENT_DETAIL.replace(':id', listing.id)
                    : ROUTES.PRODUCT.replace(':id', listing.id)) + '#content';

                  return (
                    <div key={listing.id} className="pt-2 first:pt-0 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <Link
                          to={listingUrl}
                          className="shrink-0 w-11 h-13 bg-mist border border-line overflow-hidden hover:opacity-90 transition-opacity"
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
            ) : null}
          </div>
        )}

        {/* Buyer Uploaded Evidence Photos */}
        {ticket.photos && ticket.photos.length > 0 && (
          <div className="pt-3 border-t border-line space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-ink font-medium">
                <Camera className="w-3.5 h-3.5" /> Buyer Evidence Photos ({ticket.photos.length})
              </span>
              <span>Click photo to enlarge</span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {ticket.photos.map((src, idx) => (
                <div
                  key={idx}
                  onClick={() => setViewingPhoto(src)}
                  className="w-16 h-16 sm:w-20 sm:h-20 border border-line bg-mist overflow-hidden cursor-pointer group relative hover:opacity-90 transition-opacity"
                >
                  <img
                    src={src}
                    alt={`Evidence ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-ink/60 text-paper text-[10px] opacity-0 group-hover:opacity-100 flex items-center justify-center font-mono">
                    <Eye className="w-3.5 h-3.5 mr-0.5" /> Zoom
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-muted font-mono">
              Evidence photos uploaded by buyer for seller review and defect inspection.
            </p>
          </div>
        )}
      </div>

      {/* Message Thread */}
      <div className="border border-line bg-paper p-5 space-y-4">
        <h2 className="text-xs uppercase font-mono tracking-wider text-muted">Communication Log</h2>
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 divide-y divide-line/40">
          {ticket.messages.map((m, idx) => (
            <div key={idx} className="pt-3 first:pt-0 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className={`uppercase font-medium ${
                  m.from === 'user' ? 'text-ink' : m.from === 'admin' ? 'text-danger' : 'text-ok'
                }`}>
                  {m.from === 'user' ? 'You (Buyer)' : m.from === 'admin' ? 'RE-thread Trust & Safety' : 'Seller Response'}
                </span>
                <span className="text-muted">{new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <p className="text-xs text-ink leading-relaxed bg-mist/30 p-2.5 border border-line/60">{m.text}</p>
            </div>
          ))}
        </div>

        {/* Reply Form */}
        {ticket.status !== 'resolved' ? (
          <form onSubmit={handleSendReply} className="pt-4 border-t border-line flex gap-2">
            <input
              type="text"
              data-testid="reply-input"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Type your response to seller or mediator..."
              className="flex-1 text-xs border border-line bg-mist/20 px-3 py-2 text-ink focus:outline-none focus:border-ink font-mono"
            />
            <Button type="submit" variant="primary" size="sm" isLoading={sending} data-testid="send-reply-btn">
              <Send className="w-3.5 h-3.5 mr-1" /> Send
            </Button>
          </form>
        ) : (
          <div className="pt-3 border-t border-line flex items-center gap-1.5 text-xs text-ok">
            <CheckCircle2 className="w-4 h-4" /> <span>This grievance is marked as resolved.</span>
          </div>
        )}
      </div>

      {/* Lightbox Modal for Photo Zoom */}
      {viewingPhoto && (
        <div
          className="fixed inset-0 z-50 bg-ink/80 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setViewingPhoto(null)}
        >
          <div
            className="relative max-w-3xl max-h-[90vh] bg-paper p-3 border border-line space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-line">
              <span className="font-medium text-ink uppercase tracking-wider">Buyer Evidence Photo</span>
              <button
                type="button"
                onClick={() => setViewingPhoto(null)}
                className="w-6 h-6 hover:bg-mist flex items-center justify-center"
              >
                <X className="w-4 h-4 text-ink" />
              </button>
            </div>
            <img
              src={viewingPhoto}
              alt="Buyer evidence zoomed"
              className="max-h-[75vh] w-auto mx-auto object-contain border border-line"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketDetailPage;

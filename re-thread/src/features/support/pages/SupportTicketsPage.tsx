import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { support as supportService, orders as ordersService, catalog, db } from '@/services';
import type { Ticket, Order, Listing } from '@/shared/types';
import { Button, Badge, Skeleton, EmptyState } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { PlusCircle, LifeBuoy, AlertCircle, CheckCircle2, ChevronRight, RotateCcw } from 'lucide-react';

export const SupportTicketsPage: React.FC = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketProducts, setTicketProducts] = useState<Record<string, { title: string; productId: string }>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'open' | 'escalated' | 'resolved'>('all');

  useEffect(() => {
    let active = true;
    supportService.listTickets()
      .then(async (data) => {
        if (!active) return;
        setTickets(data);

        // Resolve order garments for tickets
        try {
          const allOrders = await ordersService.list().catch(() => db.get<Order[]>('orders') ?? []);
          const productMap: Record<string, { title: string; productId: string }> = {};

          for (const t of data) {
            if (t.orderId) {
              const matched = allOrders.find((o) => o.id === t.orderId || o.code === t.orderId);
              if (matched && matched.groups.length > 0) {
                const pId = matched.groups[0]?.listingIds[0];
                if (pId) {
                  const local = (db.get<Listing[]>('listings') ?? []).find((l) => l.id === pId);
                  if (local) {
                    productMap[t.id] = { title: local.title, productId: pId };
                  } else {
                    const fetched = await catalog.getListing(pId).catch(() => null);
                    if (fetched) {
                      productMap[t.id] = { title: fetched.title, productId: pId };
                    }
                  }
                }
              }
            }
          }
          if (active) setTicketProducts(productMap);
        } catch {
          // ignore
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = tickets.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'open') return t.status === 'open' || t.status === 'seller-responded';
    return t.status === filter;
  });

  return (
    <div id="faq" data-testid="support-tickets-page" className="max-w-[1000px] mx-auto px-4 sm:px-6 py-8 space-y-6 scroll-mt-28">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Resolution Center</span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Support & Grievances</h1>
        </div>
        <Button variant="primary" size="sm" onClick={() => navigate(ROUTES.SUPPORT_NEW)} data-testid="raise-ticket-btn">
          <PlusCircle className="w-4 h-4 mr-1.5" /> <span>Raise New Ticket</span>
        </Button>
      </div>

      <div className="flex items-center gap-2 border-b border-line pb-2 overflow-x-auto text-xs">
        {(['all', 'open', 'escalated', 'resolved'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            data-testid={`tab-${tab}`}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 uppercase tracking-wider font-mono text-[11px] transition-colors ${
              filter === tab ? 'bg-ink text-paper font-medium' : 'text-muted hover:text-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<LifeBuoy className="h-10 w-10 stroke-[1.25]" />}
          title="No Support Tickets Found"
          description={filter === 'all' ? "You have no active or historical support tickets." : `No tickets matching filter: ${filter}.`}
          actionLabel="Raise Ticket"
          onAction={() => navigate(ROUTES.SUPPORT_NEW)}
        />
      ) : (
        <div className="divide-y divide-line border border-line bg-paper">
          {filtered.map((t) => (
            <div
              key={t.id}
              data-testid={`ticket-card-${t.id}`}
              onClick={() => navigate(ROUTES.SUPPORT_DETAIL.replace(':id', t.id))}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-mist/30 cursor-pointer transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-medium text-ink uppercase tracking-wider">{t.id}</span>
                  <Badge variant={t.status === 'resolved' ? 'ok' : t.status === 'escalated' ? 'danger' : 'mist'} size="sm">
                    {t.status.toUpperCase()}
                  </Badge>
                  <span className="text-[11px] font-mono px-2 py-0.5 bg-mist border border-line text-muted uppercase">
                    Issue: {t.type}
                  </span>
                  {t.returnRequest && (
                    <span className="flex items-center gap-1 text-[11px] text-ok bg-ok/10 px-2 py-0.5 border border-ok/20 font-medium">
                      <RotateCcw className="w-3 h-3" /> Return {t.returnRequest.status}
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink line-clamp-1">{t.description}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted font-mono">
                  {ticketProducts[t.id] && (
                    <span className="text-ink font-medium">
                      Item: {ticketProducts[t.id]?.title} [ID: {ticketProducts[t.id]?.productId}]
                    </span>
                  )}
                  <span>
                    {t.orderId ? `Order Ref: ${t.orderId}` : t.rentalId ? `Rental Ref: ${t.rentalId}` : 'Direct Grievance'}
                  </span>
                  <span>·</span>
                  <span>{t.messages.length} message(s)</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {t.status === 'escalated' && <AlertCircle className="w-4 h-4 text-danger" />}
                {t.status === 'resolved' && <CheckCircle2 className="w-4 h-4 text-ok" />}
                <ChevronRight className="w-4 h-4 text-muted" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SupportTicketsPage;

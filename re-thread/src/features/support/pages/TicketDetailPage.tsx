import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { support as supportService } from '@/services';
import type { Ticket } from '@/shared/types';
import { Button, Badge, Skeleton } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { ArrowLeft, Send, ShieldAlert, RotateCcw, CheckCircle2 } from 'lucide-react';

export const TicketDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const [ticket, setTicket] = useState<Ticket | null>(null);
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
          {ticket.orderId && <span>Order: {ticket.orderId}</span>}
          {ticket.rentalId && <span>Rental: {ticket.rentalId}</span>}
        </div>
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
    </div>
  );
};

export default TicketDetailPage;

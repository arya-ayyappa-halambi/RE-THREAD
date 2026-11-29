import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { admin as adminService } from '@/services';
import type { Ticket } from '@/shared/types';
import { Button, Badge, Skeleton, EmptyState } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { MessageSquare, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const AdminComplaintsPage: React.FC = () => {
  const { addToast } = useUIStore();
  const [complaints, setComplaints] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminService.complaints()
      .then((data) => { if (active) setComplaints(data); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleResolve = async (ticketId: string, decision: string) => {
    setResolvingId(ticketId);
    try {
      await adminService.resolveComplaint(ticketId, {
        decision,
        note: `Resolved by admin arbitration: ${decision}.`,
      });
      setComplaints((prev) => prev.filter((c) => c.id !== ticketId));
      addToast({ type: 'success', message: `Dispute resolved: ${decision}` });
    } catch {
      addToast({ type: 'error', message: 'Could not resolve complaint.' });
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div data-testid="admin-complaints-page" className="space-y-6">
      {/* Top Admin Navigation */}
      <div className="flex border-b border-line gap-6 text-xs uppercase tracking-widest font-mono overflow-x-auto pb-1">
        <Link to={ROUTES.ADMIN} className="pb-2 text-muted hover:text-ink transition-colors">
          Overview
        </Link>
        <Link to={ROUTES.ADMIN_USERS} className="pb-2 text-muted hover:text-ink transition-colors">
          User Directory
        </Link>
        <Link to={ROUTES.ADMIN_VERIFICATION} className="pb-2 text-muted hover:text-ink transition-colors">
          Verifications
        </Link>
        <Link to={ROUTES.ADMIN_LISTINGS} className="pb-2 text-muted hover:text-ink transition-colors">
          Catalog Management
        </Link>
        <Link to={ROUTES.ADMIN_COMPLAINTS} className="border-b-2 border-ink pb-2 text-ink font-semibold">
          Grievances
        </Link>
      </div>
      <div className="pb-4 border-b border-line flex items-center justify-between">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Trust & Safety</span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Escalated Grievances Queue</h1>
        </div>
        <Badge variant={complaints.length > 0 ? 'danger' : 'ok'} size="sm">
          {complaints.length} Disputes
        </Badge>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-10 w-10 stroke-[1.25]" />}
          title="No Escalated Grievances"
          description="All user tickets and seller disputes have been resolved or are currently being handled directly."
        />
      ) : (
        <div className="divide-y divide-line border border-line bg-paper">
          {complaints.map((c) => (
            <div key={c.id} data-testid={`complaint-item-${c.id}`} className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-medium text-ink uppercase">{c.id}</span>
                    <Badge variant={c.status === 'escalated' ? 'danger' : 'warn'} size="sm">
                      {c.status.toUpperCase()}
                    </Badge>
                    <span className="text-[11px] font-mono px-2 py-0.5 bg-mist border border-line text-muted uppercase">
                      Category: {c.type}
                    </span>
                  </div>
                  <p className="text-xs text-ink">{c.description}</p>
                  <p className="text-xs text-muted font-mono flex items-center gap-2 pt-1">
                    <span>Buyer: {c.userId}</span>
                    <span>·</span>
                    <span>Seller: {c.sellerId}</span>
                    {c.orderId && <span>· Order: {c.orderId}</span>}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={resolvingId === c.id}
                    onClick={() => handleResolve(c.id, 'Refund Approved (Seller Fault)')}
                    data-testid={`resolve-refund-btn-${c.id}`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-ok" /> Approve Refund
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={resolvingId === c.id}
                    onClick={() => handleResolve(c.id, 'Dispute Dismissed')}
                    data-testid={`dismiss-btn-${c.id}`}
                    className="text-danger hover:border-danger"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 mr-1" /> Dismiss
                  </Button>
                </div>
              </div>

              {c.messages.length > 0 && (
                <div className="p-3 bg-mist/50 border border-line text-xs font-mono space-y-1">
                  <span className="text-[10px] text-muted uppercase block">Last Message:</span>
                  <p className="text-ink">
                    <span className="font-semibold text-muted uppercase">[{c.messages[c.messages.length - 1]?.from}]: </span>
                    {c.messages[c.messages.length - 1]?.text}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminComplaintsPage;

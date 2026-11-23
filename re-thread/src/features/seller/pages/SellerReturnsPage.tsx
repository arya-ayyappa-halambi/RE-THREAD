import React, { useEffect, useState } from 'react';
import { seller as sellerService } from '@/services';
import { Badge, Button, EmptyState, Skeleton } from '@/shared/ui';
import { formatDate } from '@/shared/lib/format';
import { useUIStore } from '@/stores/ui.store';
import { RotateCcw, Check, X } from 'lucide-react';

interface ReturnQueueItem {
  orderId: string;
  listingId: string;
  reason: string;
  requestedAt: string;
}

export const SellerReturnsPage: React.FC = () => {
  const { addToast } = useUIStore();
  const [queue, setQueue] = useState<ReturnQueueItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    sellerService.returnsQueue()
      .then((res) => { if (active) setQueue(res); })
      .catch(() => { if (active) setQueue([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleDecide = async (orderId: string, approved: boolean) => {
    try {
      await sellerService.decideReturn(orderId, { approved, reason: approved ? 'Accepted by seller' : 'Item condition verified at handover' });
      setQueue((prev) => prev.filter((item) => item.orderId !== orderId));
      addToast({
        type: approved ? 'success' : 'info',
        message: `Return request ${approved ? 'approved' : 'rejected'}.`,
      });
    } catch {
      addToast({ type: 'error', message: 'Could not update return decision.' });
    }
  };

  return (
    <div data-testid="seller-returns-page" className="max-w-[1280px] mx-auto space-y-6">
      <div className="pb-4 border-b border-line">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Customer Returns</span>
        <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Returns & Grievances Queue</h1>
        <p className="text-xs text-muted mt-1">
          Review buyer return requests for items where 3-day returns were enabled.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2].map((n) => <Skeleton key={n} className="h-28 w-full" />)}</div>
      ) : queue.length === 0 ? (
        <EmptyState
          title="No pending return requests"
          description="Customer return inquiries and fit complaints will appear here for your review."
        />
      ) : (
        <div className="space-y-4">
          {queue.map((item) => (
            <div
              key={item.orderId}
              data-testid={`return-item-${item.orderId}`}
              className="border border-line bg-paper p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-line">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-medium text-ink">Order #{item.orderId}</span>
                    <Badge variant="warn" size="sm">Return Requested</Badge>
                  </div>
                  <p className="text-[11px] text-muted font-mono mt-0.5">
                    Requested on {formatDate(item.requestedAt)}
                  </p>
                </div>
                <span className="text-xs text-ok font-medium flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> 8% Discounted Platform Fee Active
                </span>
              </div>

              <div className="p-3 bg-mist border border-line text-xs space-y-1">
                <p className="font-medium text-ink uppercase tracking-wider text-[11px]">Buyer Note / Reason:</p>
                <p className="text-muted">{item.reason}</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDecide(item.orderId, false)}
                  data-testid={`reject-return-btn-${item.orderId}`}
                >
                  <X className="w-3.5 h-3.5 mr-1 text-danger" /> Reject Request
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleDecide(item.orderId, true)}
                  data-testid={`approve-return-btn-${item.orderId}`}
                >
                  <Check className="w-3.5 h-3.5 mr-1" /> Approve & Issue Return Pickup
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SellerReturnsPage;

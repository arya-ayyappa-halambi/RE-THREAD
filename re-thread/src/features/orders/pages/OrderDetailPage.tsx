import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { orders as ordersService } from '@/services';
import type { Order } from '@/shared/types';
import { Badge, Button, ErrorState, Skeleton } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { OrderTimeline } from '../components/OrderTimeline';
import { OrderGroupCard } from '../components/OrderGroupCard';
import { CheckCircle2, ArrowLeft, HelpCircle, XCircle, MapPin, CreditCard } from 'lucide-react';
import { useUIStore } from '@/stores/ui.store';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const isNewOrder = searchParams.get('created') === 'true';

  useEffect(() => {
    if (!id) return;
    let active = true;
    ordersService.get(id)
      .then((res) => { if (active) setOrder(res); })
      .catch(() => { if (active) setOrder(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const handleCancelOrder = async () => {
    if (!order || order.status !== 'placed') return;
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const updated = await ordersService.cancel(order.id);
      setOrder(updated);
      addToast({ type: 'info', message: 'Order has been cancelled.' });
    } catch {
      addToast({ type: 'error', message: 'Could not cancel order.' });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-16">
        <ErrorState
          title="Order Not Found"
          message="We could not find the requested order."
          onRetry={() => navigate(ROUTES.ORDERS)}
        />
      </div>
    );
  }

  const badgeVariant =
    order.status === 'delivered' ? 'ok' : order.status === 'cancelled' ? 'danger' : 'warn';

  return (
    <div data-testid="order-detail-page" className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {isNewOrder && (
        <div className="p-4 bg-green-50 border border-ok/30 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-ok mt-0.5 shrink-0" />
          <div className="text-xs">
            <h3 className="font-medium text-ink uppercase tracking-wider">
              Order Placed Successfully!
            </h3>
            <p className="text-muted mt-0.5">
              The seller has been notified to pack your order. Track real-time progress below.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-line gap-4">
        <div>
          <Link
            to={ROUTES.ORDERS}
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Orders
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-light uppercase tracking-wide text-ink">
              Order {order.code ?? order.id}
            </h1>
            <Badge variant={badgeVariant}>{order.status.replace('-', ' ')}</Badge>
          </div>
          <p className="text-xs text-muted mt-1 font-mono">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {order.status === 'placed' && (
            <Button
              variant="outline"
              size="sm"
              isLoading={cancelling}
              onClick={handleCancelOrder}
              data-testid="order-cancel-btn"
            >
              <XCircle className="w-3.5 h-3.5 mr-1.5 text-danger" /> Cancel Order
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`${ROUTES.SUPPORT_NEW}?orderId=${order.id}`)}
            data-testid="order-help-btn"
          >
            <HelpCircle className="w-3.5 h-3.5 mr-1.5" /> Need Help?
          </Button>
        </div>
      </div>

      <OrderTimeline status={order.status} timeline={order.timeline} />

      {/* Groups */}
      <div className="space-y-4">
        <h2 className="text-sm uppercase tracking-wider font-medium text-ink">
          Items & Fulfillment
        </h2>
        {order.groups.map((g) => (
          <OrderGroupCard key={g.sellerId} group={g} />
        ))}
      </div>

      {/* Address & Pricing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {order.address && (
          <div className="border border-line bg-paper p-4 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-medium text-ink pb-2 border-b border-line uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5" /> Delivery Address
            </div>
            <p className="font-medium text-ink">{order.address.name}</p>
            <p className="text-muted">{order.address.line1}</p>
            <p className="text-muted">{order.address.locality}, {order.address.city} – {order.address.pincode}</p>
            <p className="text-muted font-mono">Phone: {order.address.phone}</p>
          </div>
        )}

        <div className="border border-line bg-paper p-4 text-xs space-y-2">
          <div className="flex items-center gap-1.5 font-medium text-ink pb-2 border-b border-line uppercase tracking-wider">
            <CreditCard className="w-3.5 h-3.5" /> Payment Summary
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Items Subtotal</span>
            <span className="font-mono text-ink">{formatINR(order.pricing.items)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Delivery</span>
            <span className="font-mono text-ink">
              {order.pricing.courier === 0 ? 'FREE' : formatINR(order.pricing.courier)}
            </span>
          </div>
          {order.pricing.discount > 0 && (
            <div className="flex justify-between text-ok">
              <span>Discount</span>
              <span className="font-mono">−{formatINR(order.pricing.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-medium text-sm pt-2 border-t border-line text-ink">
            <span className="uppercase tracking-wider">Paid Total</span>
            <span className="font-mono">{formatINR(order.pricing.total)}</span>
          </div>
          <p className="text-[11px] text-muted pt-1 capitalize font-mono">
            Payment Mode: {order.payment.toUpperCase()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;


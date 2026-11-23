import React, { useEffect, useState } from 'react';
import { seller as sellerService } from '@/services';
import type { Order } from '@/shared/types';
import { Badge, Button, EmptyState, Skeleton } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { useUIStore } from '@/stores/ui.store';
import { Package, Truck, Handshake, CheckCircle } from 'lucide-react';

export const SellerOrdersPage: React.FC = () => {
  const { addToast } = useUIStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    sellerService.orders()
      .then((res) => { if (active) setOrders(res); })
      .catch(() => { if (active) setOrders([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleUpdateStatus = async (orderId: string, nextStatus: Order['status']) => {
    try {
      const updated = await sellerService.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      addToast({ type: 'success', message: `Order status advanced to ${nextStatus}.` });
    } catch {
      addToast({ type: 'error', message: 'Could not update order status.' });
    }
  };

  return (
    <div data-testid="seller-orders-page" className="max-w-[1280px] mx-auto space-y-6">
      <div className="pb-4 border-b border-line">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Fulfillment</span>
        <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Customer Orders</h1>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-28 w-full" />)}</div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No customer orders yet"
          description="Orders from circular fashion shoppers across Bengaluru will appear here for packing."
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const hasMeetup = order.groups.some((g) => g.delivery === 'meetup');

            return (
              <div
                key={order.id}
                data-testid={`seller-order-${order.id}`}
                className="border border-line bg-paper p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-medium text-ink">
                        {order.code ?? order.id}
                      </span>
                      <Badge variant={order.status === 'delivered' ? 'ok' : 'warn'} size="sm">
                        {order.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted mt-0.5 font-mono">
                      Placed: {formatDate(order.createdAt)} · Delivery to {order.address?.locality ?? 'Bengaluru'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono font-medium text-ink">{formatINR(order.pricing.total)}</p>
                    <p className="text-[11px] text-muted uppercase font-mono">{order.payment}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-4 text-xs">
                  <div className="flex items-center gap-1.5 text-muted">
                    {hasMeetup ? (
                      <>
                        <Handshake className="w-4 h-4 text-ok" />
                        <span>Direct Meetup Handover</span>
                      </>
                    ) : (
                      <>
                        <Truck className="w-4 h-4 text-ink" />
                        <span>Doorstep Courier Dispatch</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {order.status === 'placed' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleUpdateStatus(order.id, 'packed')}
                        data-testid={`mark-packed-btn-${order.id}`}
                      >
                        <Package className="w-3.5 h-3.5 mr-1" /> Mark Packed
                      </Button>
                    )}
                    {order.status === 'packed' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleUpdateStatus(order.id, 'shipped')}
                        data-testid={`mark-shipped-btn-${order.id}`}
                      >
                        <Truck className="w-3.5 h-3.5 mr-1" /> Dispatch / Out for Meetup
                      </Button>
                    )}
                    {order.status === 'shipped' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateStatus(order.id, 'delivered')}
                        data-testid={`mark-delivered-btn-${order.id}`}
                      >
                        <CheckCircle className="w-3.5 h-3.5 mr-1 text-ok" /> Mark Handover Complete
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SellerOrdersPage;

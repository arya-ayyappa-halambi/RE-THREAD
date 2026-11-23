import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { orders as ordersService } from '@/services';
import type { Order } from '@/shared/types';
import { Badge, EmptyState, Skeleton } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { Package, ArrowRight, Truck, Handshake } from 'lucide-react';

export const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const [orderList, setOrderList] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all' | 'active' | 'delivered' | 'cancelled'>('all');

  useEffect(() => {
    let active = true;
    ordersService.list()
      .then((res) => { if (active) setOrderList(res); })
      .catch(() => { if (active) setOrderList([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredOrders = orderList.filter((o) => {
    if (tab === 'all') return true;
    if (tab === 'active') return ['placed', 'packed', 'shipped'].includes(o.status);
    return o.status === tab;
  });

  return (
    <div data-testid="orders-page" className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-line mb-6">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Purchase History</span>
        <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-wide text-ink mt-0.5 flex items-center gap-2">
          <Package className="w-6 h-6 stroke-[1.5]" /> My Orders
        </h1>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 pb-4 mb-6 border-b border-line overflow-x-auto no-scrollbar">
        {(['all', 'active', 'delivered', 'cancelled'] as const).map((t) => (
          <button
            key={t}
            type="button"
            data-testid={`orders-tab-${t}`}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 text-xs uppercase tracking-wider transition-colors shrink-0 ${
              tab === t
                ? 'border-b-2 border-ink text-ink font-medium'
                : 'text-muted hover:text-ink'
            }`}
          >
            {t === 'all' ? 'All Orders' : t} ({
              t === 'all'
                ? orderList.length
                : t === 'active'
                ? orderList.filter((o) => ['placed', 'packed', 'shipped'].includes(o.status)).length
                : orderList.filter((o) => o.status === t).length
            })
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => <Skeleton key={n} className="h-28 w-full" />)}
        </div>
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          title={tab === 'all' ? 'No orders placed yet' : `No ${tab} orders`}
          description="Find verified second-hand items and support circular fashion in Bengaluru."
          actionLabel="Explore New Drops"
          onAction={() => navigate(ROUTES.BROWSE)}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const hasMeetup = order.groups.some((g) => g.delivery === 'meetup');
            const totalItems = order.groups.reduce((s, g) => s + g.listingIds.length, 0);
            const badgeVariant =
              order.status === 'delivered' ? 'ok' : order.status === 'cancelled' ? 'danger' : 'warn';

            return (
              <div
                key={order.id}
                data-testid={`order-card-${order.id}`}
                className="border border-line bg-paper p-4 sm:p-5 hover:border-ink transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs font-mono font-medium text-ink">
                      {order.code ?? order.id}
                    </span>
                    <Badge variant={badgeVariant} size="sm">
                      {order.status.replace('-', ' ')}
                    </Badge>
                    <span className="text-xs text-muted">
                      {totalItems} {totalItems === 1 ? 'item' : 'items'} · {order.groups.length} {order.groups.length === 1 ? 'seller' : 'sellers'}
                    </span>
                  </div>

                  <p className="text-[11px] text-muted font-mono">
                    Placed on {formatDate(order.createdAt)}
                  </p>

                  <div className="flex items-center gap-2 pt-1 text-[11px] text-muted">
                    {hasMeetup ? (
                      <span className="flex items-center gap-1 text-ok">
                        <Handshake className="w-3.5 h-3.5" /> Direct Meetup included
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5" /> Courier Delivery
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-line">
                  <span className="text-sm font-mono font-medium text-ink">
                    {formatINR(order.pricing.total)}
                  </span>
                  <Link
                    to={`${ROUTES.ORDERS}/${order.id}`}
                    data-testid={`order-view-btn-${order.id}`}
                    className="inline-flex items-center gap-1 text-xs uppercase tracking-wider font-medium text-ink hover:text-muted transition-colors"
                  >
                    <span>View Tracking</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;


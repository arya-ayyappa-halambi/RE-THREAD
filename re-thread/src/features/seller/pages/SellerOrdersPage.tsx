import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { seller as sellerService, catalog } from '@/services';
import type { Order, Listing } from '@/shared/types';
import { Badge, Button, EmptyState, Skeleton } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { useUIStore } from '@/stores/ui.store';
import {
  Package,
  Truck,
  Handshake,
  CheckCircle,
  ExternalLink,
  ArrowRight,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';

export const SellerOrdersPage: React.FC = () => {
  const { addToast } = useUIStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [listingsMap, setListingsMap] = useState<Record<string, Listing>>({});

  useEffect(() => {
    let active = true;
    sellerService.orders()
      .then((res) => {
        if (!active) return;
        setOrders(res);

        // Fetch all referenced listings across customer orders
        const allListingIds = Array.from(
          new Set(res.flatMap((o) => o.groups.flatMap((g) => g.listingIds)))
        );

        if (allListingIds.length > 0) {
          Promise.allSettled(allListingIds.map((id) => catalog.getListing(id))).then((results) => {
            if (!active) return;
            const map: Record<string, Listing> = {};
            results.forEach((r) => {
              if (r.status === 'fulfilled' && r.value) {
                map[r.value.id] = r.value;
              }
            });
            setListingsMap(map);
          });
        }
      })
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
        <div className="space-y-5">
          {orders.map((order) => {
            const hasMeetup = order.groups.some((g) => g.delivery === 'meetup');
            const allOrderListingIds = order.groups.flatMap((g) => g.listingIds);

            return (
              <div
                key={order.id}
                data-testid={`seller-order-${order.id}`}
                className="border border-line bg-paper p-5 space-y-4 shadow-sm"
              >
                {/* Order Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-semibold text-ink">
                        {order.code ?? order.id}
                      </span>
                      <Badge variant={order.status === 'delivered' ? 'ok' : 'warn'} size="sm">
                        {order.status}
                      </Badge>
                      <span className="text-xs text-muted">
                        ({allOrderListingIds.length} {allOrderListingIds.length === 1 ? 'item' : 'items'})
                      </span>
                    </div>
                    <p className="text-[11px] text-muted mt-1 font-mono">
                      Placed: {formatDate(order.createdAt)} · Delivery to {order.address?.locality ?? 'Bengaluru'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono font-medium text-ink">{formatINR(order.pricing.total)}</p>
                    <p className="text-[11px] text-muted uppercase font-mono">{order.payment}</p>
                  </div>
                </div>

                {/* Ordered Products Section */}
                <div className="space-y-3 py-1">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-muted block">
                    Garments Ordered
                  </span>

                  <div className="divide-y divide-line/60 border border-line bg-mist/20">
                    {allOrderListingIds.map((listingId, idx) => {
                      const listing = listingsMap[listingId];
                      const listingUrl = listing?.kind === 'rent'
                        ? ROUTES.RENT_DETAIL.replace(':id', listingId)
                        : ROUTES.PRODUCT.replace(':id', listingId);

                      return (
                        <div
                          key={`${listingId}-${idx}`}
                          className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          {/* Image & Title & Details */}
                          <div className="flex items-center gap-3.5 min-w-0">
                            <Link
                              to={listingUrl}
                              className="w-14 h-18 sm:w-16 sm:h-20 bg-mist overflow-hidden shrink-0 border border-line hover:opacity-90 transition-opacity flex items-center justify-center"
                              title="Click to view listing"
                            >
                              {listing?.images?.[0] ? (
                                <img
                                  src={listing.images[0]}
                                  alt={listing.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <ShoppingBag className="w-5 h-5 text-muted" />
                              )}
                            </Link>

                            <div className="min-w-0 space-y-1">
                              <Link
                                to={listingUrl}
                                data-testid={`order-listing-link-${listingId}`}
                                className="text-sm font-medium text-ink hover:underline line-clamp-1 inline-flex items-center gap-1.5 group"
                              >
                                <span>{listing?.title ?? `Listing #${listingId.slice(0, 8)}`}</span>
                                <ExternalLink className="w-3.5 h-3.5 text-muted group-hover:text-ink shrink-0" />
                              </Link>

                              <div className="flex items-center gap-2 flex-wrap text-[11px] text-muted font-mono">
                                {listing?.brand && (
                                  <span className="text-ink font-medium">{listing.brand}</span>
                                )}
                                {listing?.brand && <span>·</span>}
                                {listing?.size && <span>Size: {listing.size}</span>}
                                {listing?.size && <span>·</span>}
                                {listing?.condition && (
                                  <span className="capitalize">{listing.condition}</span>
                                )}
                                {listing?.code && (
                                  <>
                                    <span>·</span>
                                    <span className="inline-flex items-center gap-0.5 text-ink bg-mist px-1.5 py-0.5">
                                      <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                                      {listing.code}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Price & Action Link */}
                          <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-center shrink-0 gap-1.5 pl-17 sm:pl-0">
                            {listing?.price ? (
                              <span className="text-sm font-mono font-medium text-ink">
                                {formatINR(listing.price)}
                              </span>
                            ) : null}

                            <Link
                              to={listingUrl}
                              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-ink hover:text-muted hover:underline"
                            >
                              <span>View Listing</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Fulfillment Bar & Actions */}
                <div className="pt-3 border-t border-line flex items-center justify-between flex-wrap gap-4 text-xs">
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

                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      to={ROUTES.ORDER_DETAIL.replace(':id', order.id)}
                      className="px-3 py-1.5 border border-line text-xs font-mono uppercase tracking-wider text-ink hover:bg-mist transition-colors"
                    >
                      View Order Details
                    </Link>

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

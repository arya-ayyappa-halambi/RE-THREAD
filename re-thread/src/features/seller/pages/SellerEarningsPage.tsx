import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { seller as sellerService } from '@/services';
import type { EarningsSummary } from '@/services/contracts/seller.contract';
import { Badge, Skeleton } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import {
  IndianRupee,
  ArrowDownRight,
  FileText,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Clock,
} from 'lucide-react';

export const SellerEarningsPage: React.FC = () => {
  const [data, setData] = useState<EarningsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    sellerService.earnings()
      .then((res) => { if (active) setData(res); })
      .catch(() => { if (active) setData(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto space-y-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div data-testid="seller-earnings-page" className="max-w-[1280px] mx-auto space-y-8">
      <div className="pb-4 border-b border-line">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Finances</span>
        <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Earnings & Payout Statements</h1>
      </div>

      {/* Payout Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border border-line bg-paper p-5 space-y-1">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs uppercase tracking-wider font-medium">Total Paid Out</span>
            <CheckCircle2 className="w-4 h-4 text-ok" />
          </div>
          <p className="text-3xl font-mono font-medium text-ink" data-testid="earnings-total-paid">
            {formatINR(data?.totalPayout ?? 0)}
          </p>
          <p className="text-[11px] text-muted">Transferred directly to registered UPI / Bank account.</p>
        </div>

        <div className="border border-line bg-paper p-5 space-y-1">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs uppercase tracking-wider font-medium">Pending Payout</span>
            <IndianRupee className="w-4 h-4 text-warn" />
          </div>
          <p className="text-3xl font-mono font-medium text-ink" data-testid="earnings-pending">
            {formatINR(data?.pendingPayout ?? 0)}
          </p>
          <p className="text-[11px] text-muted">Processing for orders delivered in the last 48 hours.</p>
        </div>
      </div>

      {/* Fee Breakdown */}
      <div className="border border-line bg-paper p-5 space-y-4">
        <h2 className="text-xs uppercase tracking-wider font-medium text-ink pb-2 border-b border-line">
          Platform Fee Breakdown
        </h2>
        <div className="divide-y divide-line/60 text-xs">
          {data?.feeBreakdown.map((fee, idx) => (
            <div key={idx} className="py-2.5 flex items-center justify-between">
              <span className="text-muted">{fee.label}</span>
              <span className="font-mono text-ink">−{formatINR(fee.amount)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Statement Table */}
      <div className="border border-line bg-paper p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-line">
          <h2 className="text-xs uppercase tracking-wider font-medium text-ink flex items-center gap-2">
            <FileText className="w-4 h-4 text-ink" /> Recent Payout Dispatches
          </h2>
          <span className="text-xs text-muted font-mono">Bengaluru Automated NEFT</span>
        </div>

        <div className="divide-y divide-line/60">
          {data?.statement.map((row, idx) => {
            const isSettled = row.status === 'settled' || !row.status;

            return (
              <div key={row.id ?? idx} className="py-4 space-y-3">
                {/* Statement Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-ink">{row.description}</p>
                      <Badge
                        variant={isSettled ? 'ok' : 'warn'}
                        size="sm"
                      >
                        {isSettled ? (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-ok" /> Settled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-warn" /> Dispatched / In-Transit
                          </span>
                        )}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted font-mono mt-0.5">
                      Date: {row.date} {row.orderCode ? `· Order Ref: #${row.orderCode}` : ''}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="font-mono font-medium text-ok flex items-center gap-1 text-sm sm:justify-end">
                      <ArrowDownRight className="w-3.5 h-3.5" /> +{formatINR(row.amount)}
                    </span>
                    {row.grossAmount !== undefined && row.platformFee !== undefined ? (
                      <span className="text-[11px] text-muted font-mono block">
                        Gross: {formatINR(row.grossAmount)} · Platform Fee: −{formatINR(row.platformFee)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-muted uppercase font-mono">
                        {isSettled ? 'Settled to Bank' : 'Pending Delivery'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Products Detail with Direct Href Link */}
                {row.items && row.items.length > 0 && (
                  <div className="bg-mist/20 border border-line divide-y divide-line/40">
                    {row.items.map((item, itemIdx) => {
                      const listingUrl = item.kind === 'rent'
                        ? ROUTES.RENT_DETAIL.replace(':id', item.listingId)
                        : ROUTES.PRODUCT.replace(':id', item.listingId);

                      return (
                        <div
                          key={`${item.listingId}-${itemIdx}`}
                          className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Link
                              to={listingUrl}
                              className="w-12 h-14 sm:w-14 sm:h-16 bg-mist overflow-hidden shrink-0 border border-line hover:opacity-90 transition-opacity flex items-center justify-center"
                              title="Click to view listing"
                            >
                              {item.images?.[0] ? (
                                <img
                                  src={item.images[0]}
                                  alt={item.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <ShoppingBag className="w-4 h-4 text-muted" />
                              )}
                            </Link>

                            <div className="min-w-0 space-y-0.5">
                              <Link
                                to={listingUrl}
                                data-testid={`earnings-listing-link-${item.listingId}`}
                                className="text-xs sm:text-sm font-medium text-ink hover:underline line-clamp-1 inline-flex items-center gap-1.5 group"
                              >
                                <span>{item.title}</span>
                                <ExternalLink className="w-3 h-3 text-muted group-hover:text-ink shrink-0" />
                              </Link>

                              <div className="flex items-center gap-2 flex-wrap text-[11px] text-muted font-mono">
                                {item.brand && <span className="text-ink font-medium">{item.brand}</span>}
                                {item.brand && <span>·</span>}
                                {item.size && <span>Size: {item.size}</span>}
                                {item.code && (
                                  <>
                                    <span>·</span>
                                    <span className="inline-flex items-center gap-0.5 text-ink bg-mist px-1 py-0.5">
                                      <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                                      {item.code}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-center shrink-0 gap-1 pl-15 sm:pl-0">
                            <div className="text-right text-xs font-mono">
                              <span className="text-muted">Item: {formatINR(item.price)}</span>
                              <span className="text-sale ml-2">
                                Fee ({(item.feeRate * 100).toFixed(0)}%): −{formatINR(item.feeAmount)}
                              </span>
                              <span className="text-ok font-medium ml-2">
                                = +{formatINR(item.netPayout)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {row.orderId && (
                                <Link
                                  to={ROUTES.ORDER_DETAIL.replace(':id', row.orderId)}
                                  className="text-[10px] font-mono uppercase tracking-wider text-muted hover:text-ink hover:underline"
                                >
                                  Order Tracking
                                </Link>
                              )}
                              <Link
                                to={listingUrl}
                                className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-ink hover:text-muted hover:underline"
                              >
                                <span>View Listing</span>
                                <ArrowRight className="w-2.5 h-2.5" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SellerEarningsPage;

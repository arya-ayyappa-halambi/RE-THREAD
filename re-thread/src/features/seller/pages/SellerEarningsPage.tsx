import React, { useEffect, useState } from 'react';
import { seller as sellerService } from '@/services';
import type { EarningsSummary } from '@/services/contracts/seller.contract';
import { Skeleton } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { IndianRupee, ArrowDownRight, FileText, CheckCircle2 } from 'lucide-react';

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

        <div className="divide-y divide-line/60 text-xs">
          {data?.statement.map((row, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-ink">{row.description}</p>
                <p className="text-[11px] text-muted font-mono">{row.date}</p>
              </div>
              <div className="text-right">
                <span className="font-mono font-medium text-ok flex items-center gap-1">
                  <ArrowDownRight className="w-3.5 h-3.5" /> +{formatINR(row.amount)}
                </span>
                <span className="text-[10px] text-muted uppercase font-mono">Settled</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SellerEarningsPage;

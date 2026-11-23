import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { RentalBooking } from '@/shared/types';
import { rentals as rentalsService } from '@/services';
import { Button } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { AlertCircle, CheckCircle2, ShieldCheck, HelpCircle } from 'lucide-react';

export interface RentalDuesPanelProps {
  booking: RentalBooking;
  onUpdate: (updated: RentalBooking) => void;
}

export const RentalDuesPanel: React.FC<RentalDuesPanelProps> = ({ booking, onUpdate }) => {
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const [paying, setPaying] = useState(false);

  const unpaidDues = booking.dues.filter((d) => !d.paid);
  const totalUnpaid = unpaidDues.reduce((s, d) => s + d.amount, 0);
  const hasUnpaid = totalUnpaid > 0;

  const handlePayDues = async () => {
    setPaying(true);
    try {
      const updated = await rentalsService.payDues(booking.id);
      onUpdate(updated);
      addToast({ type: 'success', message: 'Outstanding rental dues settled successfully!' });
    } catch {
      addToast({ type: 'error', message: 'Could not settle dues.' });
    } finally {
      setPaying(false);
    }
  };

  return (
    <div data-testid="rental-dues-panel" className="border border-line bg-paper p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <h3 className="text-xs uppercase tracking-wider font-medium text-ink flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-ink" /> Deposit & Dues Summary
        </h3>
        {hasUnpaid ? (
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-red-100 text-danger border border-red-200">
            Payment Due
          </span>
        ) : (
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-green-100 text-ok border border-green-200">
            In Good Standing
          </span>
        )}
      </div>

      <div className="space-y-2.5 text-xs">
        <div className="flex justify-between items-center">
          <span className="text-muted">Security Deposit Held</span>
          <span className="font-mono text-ink font-medium">{formatINR(booking.deposit)}</span>
        </div>
        <p className="text-[11px] text-muted">
          Refunded automatically once post-pickup QC is completed without damage or delays.
        </p>

        {booking.dues.length > 0 && (
          <div className="pt-2 border-t border-line space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
              Dues Breakdown
            </p>
            {booking.dues.map((due, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-1 text-muted">
                  {due.paid ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-ok" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-danger" />
                  )}
                  <span className="capitalize">{due.kind.replace('-', ' ')}</span>
                  <span className="text-[10px] font-mono">({formatDate(due.accruedAt)})</span>
                </span>
                <span className={`font-mono ${due.paid ? 'line-through text-muted' : 'text-danger font-medium'}`}>
                  {formatINR(due.amount)}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-between items-center pt-2 border-t border-line font-medium">
          <span className="text-ink uppercase tracking-wider text-xs">Total Outstanding</span>
          <span className={`font-mono text-sm ${hasUnpaid ? 'text-danger' : 'text-ink'}`}>
            {formatINR(totalUnpaid)}
          </span>
        </div>
      </div>

      {hasUnpaid && (
        <Button
          variant="primary"
          size="sm"
          className="w-full"
          isLoading={paying}
          onClick={handlePayDues}
          data-testid="pay-dues-btn"
        >
          Pay Dues · {formatINR(totalUnpaid)}
        </Button>
      )}

      <div className="pt-2 border-t border-line flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={() => navigate(`${ROUTES.SUPPORT_NEW}?rentalId=${booking.id}`)}
          data-testid="report-rental-issue-btn"
          className="inline-flex items-center gap-1 text-muted hover:text-ink transition-colors"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Report an Issue / Dispute</span>
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import type { RentalBooking } from '@/shared/types';
import { formatDate } from '@/shared/lib/format';
import { Check, Clock, AlertTriangle } from 'lucide-react';

interface RentalQcStage {
  key: string;
  label: string;
  doneBy: string;
}

const QC_STAGES: RentalQcStage[] = [
  { key: 'requested', label: 'Requested', doneBy: 'platform' },
  { key: 'confirmed', label: 'Confirmed', doneBy: 'seller' },
  { key: 'pre-delivery', label: 'QC: Pre-delivery', doneBy: 'seller' },
  { key: 'in-transit', label: 'In Transit / Meetup', doneBy: 'courier' },
  { key: 'post-delivery', label: 'QC: Post-delivery', doneBy: 'renter' },
  { key: 'active', label: 'Rental Active', doneBy: 'platform' },
  { key: 'pre-pickup', label: 'QC: Pre-pickup', doneBy: 'renter' },
  { key: 'picked-up', label: 'Pickup', doneBy: 'seller' },
  { key: 'post-pickup', label: 'QC: Post-pickup', doneBy: 'seller' },
  { key: 'closed', label: 'Closed', doneBy: 'platform' },
];

const STATUS_TO_STEP: Record<string, number> = {
  'requested': 0, 'confirmed': 1, 'in-transit': 3,
  'active': 5, 'return-due': 5, 'picked-up': 7, 'closed': 9, 'overdue': 5, 'disputed': 5,
};

export interface RentalStatusTimelineProps {
  booking: RentalBooking;
}

export const RentalStatusTimeline: React.FC<RentalStatusTimelineProps> = ({ booking }) => {
  const currentStep = STATUS_TO_STEP[booking.status] ?? 0;
  const isOverdue = booking.status === 'overdue';

  return (
    <div data-testid="rental-status-timeline" className="border border-line bg-paper p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs uppercase tracking-wider font-medium text-ink">Rental Journey</h3>
        {isOverdue && (
          <span className="flex items-center gap-1 text-[11px] text-warn font-medium">
            <AlertTriangle className="w-3.5 h-3.5" /> Overdue
          </span>
        )}
      </div>

      <div className="relative">
        <div className="absolute left-3 top-0 bottom-0 w-px bg-line" />
        <div className="space-y-4">
          {QC_STAGES.map((stage, idx) => {
            const isComplete = idx <= currentStep;
            const isCurrent = idx === currentStep;
            const matchQc = booking.qc.find((q) => q.stage === stage.key || stage.key === 'requested');
            return (
              <div key={stage.key} className="flex items-start gap-3 pl-7 relative">
                <div
                  className={`absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                    isComplete ? 'bg-ink text-paper' : 'bg-paper border-2 border-line text-muted'
                  }`}
                >
                  {isComplete ? <Check className="w-3 h-3" /> : <span className="text-[9px]">{idx + 1}</span>}
                </div>
                <div className="pb-1">
                  <p className={`text-xs font-medium ${isCurrent ? 'text-ink' : isComplete ? 'text-ink' : 'text-muted'}`}>
                    {stage.label}
                  </p>
                  <p className="text-[10px] text-muted">
                    By: {stage.doneBy}
                    {isCurrent && <span className="ml-2 text-ok flex items-center gap-0.5 inline-flex"><Clock className="w-2.5 h-2.5" /> In Progress</span>}
                  </p>
                  {matchQc?.at && (
                    <p className="text-[10px] font-mono text-muted mt-0.5">{formatDate(matchQc.at)}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

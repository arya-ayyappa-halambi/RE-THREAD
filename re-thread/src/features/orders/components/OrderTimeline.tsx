import React from 'react';
import type { Order } from '@/shared/types';
import { formatDate } from '@/shared/lib/format';
import { Check, Clock, AlertCircle } from 'lucide-react';

export interface OrderTimelineProps {
  status: Order['status'];
  timeline: Order['timeline'];
}

const STAGES: { key: Order['status']; label: string }[] = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'packed', label: 'Packed by Seller' },
  { key: 'shipped', label: 'Out for Delivery / Meetup' },
  { key: 'delivered', label: 'Delivered & Completed' },
];

export const OrderTimeline: React.FC<OrderTimelineProps> = ({ status, timeline }) => {
  const isCancelled = status === 'cancelled';
  const stageIndex = STAGES.findIndex((s) => s.key === status);
  const currentStep = isCancelled ? -1 : stageIndex === -1 ? 0 : stageIndex;

  return (
    <div data-testid="order-timeline" className="border border-line bg-paper p-5 space-y-4">
      <h3 className="text-xs uppercase tracking-wider font-medium text-ink">
        Fulfillment Progress
      </h3>

      {isCancelled ? (
        <div className="flex items-center gap-2 p-3 bg-red-50 text-danger border border-red-200 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>This order was cancelled.</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {STAGES.map((stage, idx) => {
            const isCompleted = idx <= currentStep;
            const isCurrent = idx === currentStep;
            const matchEvent = timeline.find((t) => t.status === stage.key);

            return (
              <div key={stage.key} className="space-y-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono transition-colors ${
                      isCompleted
                        ? 'bg-ink text-paper'
                        : 'border border-line text-muted bg-paper'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <div className="h-0.5 flex-1 bg-line hidden sm:block" />
                </div>
                <div>
                  <p
                    className={`text-xs font-medium ${
                      isCurrent ? 'text-ink' : isCompleted ? 'text-ink' : 'text-muted'
                    }`}
                  >
                    {stage.label}
                  </p>
                  {matchEvent ? (
                    <p className="text-[10px] text-muted font-mono mt-0.5">
                      {formatDate(matchEvent.at)}
                    </p>
                  ) : isCurrent ? (
                    <p className="text-[10px] text-ok flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" /> In Progress
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};


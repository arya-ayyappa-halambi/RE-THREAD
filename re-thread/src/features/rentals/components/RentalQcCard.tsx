import React, { useState } from 'react';
import type { RentalBooking, QcCheck } from '@/shared/types';
import { rentals as rentalsService } from '@/services';
import { Button, Badge } from '@/shared/ui';
import { formatDate } from '@/shared/lib/format';
import { useUIStore } from '@/stores/ui.store';
import { CheckCircle2, Clock, Lock, Sparkles, Upload } from 'lucide-react';

export interface RentalQcCardProps {
  booking: RentalBooking;
  stage: QcCheck['stage'];
  stageIndex: number;
  activeStageIndex: number;
  onUpdate: (updated: RentalBooking) => void;
}

const STAGE_CONFIG: Record<QcCheck['stage'], { title: string; actor: string; desc: string }> = {
  'pre-delivery': {
    title: '1. Pre-Delivery QC',
    actor: 'Seller Inspection',
    desc: 'Seller inspects and verifies garment before dispatch or meetup.',
  },
  'post-delivery': {
    title: '2. Post-Delivery QC',
    actor: 'Renter Receipt',
    desc: 'Renter confirms fit and verifies garment condition on arrival.',
  },
  'pre-pickup': {
    title: '3. Pre-Pickup QC',
    actor: 'Renter Return',
    desc: 'Renter packages and documents garment condition before handover.',
  },
  'post-pickup': {
    title: '4. Post-Pickup QC',
    actor: 'Seller Return Check',
    desc: 'Seller finalizes condition inspection for deposit settlement.',
  },
};

export const RentalQcCard: React.FC<RentalQcCardProps> = ({
  booking,
  stage,
  stageIndex,
  activeStageIndex,
  onUpdate,
}) => {
  const { addToast } = useUIStore();
  const config = STAGE_CONFIG[stage];
  const existingCheck = booking.qc.find((q) => q.stage === stage);
  const isCompleted = !!existingCheck;
  const isCurrent = stageIndex === activeStageIndex && !isCompleted;
  const isLocked = stageIndex > activeStageIndex;

  const [checklist, setChecklist] = useState({
    ironed: true,
    clean: true,
    noDamage: true,
    sizeMatches: true,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const updated = await rentalsService.submitQc(booking.id, stage, {
        photos: ['/mock/qc-sample-1.jpg'],
        checklist,
      });
      onUpdate(updated);
      addToast({ type: 'success', message: `${config.title} completed & verified with AI!` });
    } catch {
      addToast({ type: 'error', message: 'Could not submit QC check.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-testid={`rental-qc-card-${stage}`}
      className={`border p-4 transition-colors ${
        isCompleted
          ? 'border-line bg-paper'
          : isCurrent
          ? 'border-ink bg-mist/30'
          : 'border-line/60 bg-paper/50 opacity-75'
      }`}
    >
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs uppercase tracking-wider font-medium text-ink">{config.title}</h4>
            {isCompleted ? (
              <Badge variant="ok" size="sm">Passed</Badge>
            ) : isCurrent ? (
              <Badge variant="warn" size="sm">Action Required</Badge>
            ) : (
              <span className="text-[10px] font-mono uppercase text-muted flex items-center gap-1">
                <Lock className="w-3 h-3" /> Locked
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted mt-0.5">{config.desc} ({config.actor})</p>
        </div>
        {existingCheck?.at && (
          <span className="text-[10px] font-mono text-muted shrink-0">
            {formatDate(existingCheck.at)}
          </span>
        )}
      </div>

      {isCompleted && (
        <div className="pt-3 space-y-2 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <span className="flex items-center gap-1.5 text-ok"><CheckCircle2 className="w-3.5 h-3.5" /> Ironed</span>
            <span className="flex items-center gap-1.5 text-ok"><CheckCircle2 className="w-3.5 h-3.5" /> Clean</span>
            <span className="flex items-center gap-1.5 text-ok"><CheckCircle2 className="w-3.5 h-3.5" /> No Damage</span>
            <span className="flex items-center gap-1.5 text-ok"><CheckCircle2 className="w-3.5 h-3.5" /> Size Confirmed</span>
          </div>
          <div className="pt-2 flex items-center justify-between text-[11px] text-muted">
            <span className="flex items-center gap-1 text-ok">
              <Sparkles className="w-3 h-3" /> AI Verification: 95% Confidence (Pass)
            </span>
            <span className="font-mono">Audited by {existingCheck.doneBy}</span>
          </div>
        </div>
      )}

      {isCurrent && (
        <div className="pt-3 space-y-3 text-xs">
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted">Verification Checklist</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={checklist.ironed} onChange={(e) => setChecklist((p) => ({ ...p, ironed: e.target.checked }))} data-testid={`qc-check-ironed-${stage}`} />
              <span>Garment Ironed</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={checklist.clean} onChange={(e) => setChecklist((p) => ({ ...p, clean: e.target.checked }))} data-testid={`qc-check-clean-${stage}`} />
              <span>Clean / Spot-Free</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={checklist.noDamage} onChange={(e) => setChecklist((p) => ({ ...p, noDamage: e.target.checked }))} data-testid={`qc-check-nodamage-${stage}`} />
              <span>No Tears / Stains</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={checklist.sizeMatches} onChange={(e) => setChecklist((p) => ({ ...p, sizeMatches: e.target.checked }))} data-testid={`qc-check-sizematches-${stage}`} />
              <span>Measurements Match</span>
            </label>
          </div>

          <div className="p-3 bg-paper border border-line flex items-center justify-between text-xs text-muted">
            <span className="flex items-center gap-1.5"><Upload className="w-3.5 h-3.5" /> 1 Verification Photo Ready</span>
            <span className="text-[10px] font-mono text-ok">AI Ready</span>
          </div>

          <Button
            variant="primary"
            size="sm"
            className="w-full"
            isLoading={submitting}
            onClick={handleSubmit}
            data-testid={`qc-submit-btn-${stage}`}
          >
            <span>Complete & Verify Stage</span>
          </Button>
        </div>
      )}

      {isLocked && (
        <div className="pt-2 text-[11px] text-muted flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>Pending completion of previous stage.</span>
        </div>
      )}
    </div>
  );
};

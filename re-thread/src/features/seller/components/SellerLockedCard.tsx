import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { Lock, PlusCircle, Sparkles } from 'lucide-react';

export const SellerLockedCard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div data-testid="seller-locked-dashboard" className="relative min-h-[500px] flex items-center justify-center p-4">
      {/* Blurred layout backdrop */}
      <div className="absolute inset-0 filter blur-md opacity-25 pointer-events-none select-none space-y-6 p-6">
        <div className="grid grid-cols-4 gap-4">
          <div className="h-24 bg-ink/30 border border-line" />
          <div className="h-24 bg-ink/30 border border-line" />
          <div className="h-24 bg-ink/30 border border-line" />
          <div className="h-24 bg-ink/30 border border-line" />
        </div>
        <div className="h-64 bg-ink/20 border border-line" />
        <div className="h-40 bg-ink/20 border border-line" />
      </div>

      {/* Centered unlock card (Spec Requirement) */}
      <div className="relative z-10 max-w-md w-full bg-paper border border-line p-8 text-center space-y-4 shadow-xl">
        <div className="w-12 h-12 rounded-full bg-mist border border-line mx-auto flex items-center justify-center">
          <Lock className="w-5 h-5 text-ink" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg uppercase tracking-wide font-medium text-ink">
            Seller Dashboard Locked
          </h2>
          <p className="text-xs text-muted leading-relaxed">
            Create a sale or sell clothes to unlock your dashboard, track buyer orders, view rental QC checks, and manage payouts.
          </p>
        </div>

        <div className="pt-2">
          <Button
            variant="primary"
            size="md"
            className="w-full"
            onClick={() => navigate(ROUTES.SELL_NEW)}
            data-testid="seller-locked-start-selling-btn"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            <span>Start Selling</span>
          </Button>
        </div>

        <p className="text-[11px] text-muted flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3 text-ok" />
          <span>Publishing your first listing immediately unlocks all seller features.</span>
        </p>
      </div>
    </div>
  );
};

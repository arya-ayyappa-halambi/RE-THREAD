import React from 'react';
import { Link } from 'react-router-dom';
import type { User } from '@/shared/types';
import { Badge } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import {
  Leaf,
  Droplets,
  Package,
  Calendar,
  Heart,
  ArrowRight,
  Shirt,
  Ruler,
} from 'lucide-react';

export interface BuyerAccountViewProps {
  user: User;
  returnCount?: number;
}

export const BuyerAccountView: React.FC<BuyerAccountViewProps> = ({ user, returnCount = 0 }) => {
  const sizing = user.sizing ?? {
    topSize: 'M',
    bottomSize: '32',
    shoeSize: 'UK 9',
    ethnicSize: '40',
  };

  const eco = user.ecoImpact ?? {
    co2SavedKg: 48.5,
    waterSavedLiters: 18200,
    garmentsRehomed: 6,
  };

  return (
    <div className="space-y-6" data-testid="buyer-account-view">
      {/* Sizing & Fit Passport */}
      <div className="border border-line bg-paper p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted block">
              Personalized Fitting
            </span>
            <h2 className="text-sm font-medium text-ink uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
              <Ruler className="w-4 h-4 text-ink" /> Fashion Sizing Passport
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {returnCount > 0 && (
              <span className="text-[11px] font-mono text-muted hidden sm:inline">
                {returnCount} Hassle-Free Returns
              </span>
            )}
            <Badge variant="mist" size="sm">
              Smart Fit Active
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-mist/30 border border-line text-left space-y-1">
            <span className="text-[10px] font-mono text-muted uppercase">Tops & Blazers</span>
            <p className="text-base font-mono font-medium text-ink">{sizing.topSize}</p>
            <span className="text-[9px] text-muted block">Chest ~38 in</span>
          </div>

          <div className="p-3 bg-mist/30 border border-line text-left space-y-1">
            <span className="text-[10px] font-mono text-muted uppercase">Trousers & Jeans</span>
            <p className="text-base font-mono font-medium text-ink">{sizing.bottomSize}</p>
            <span className="text-[9px] text-muted block">Waist ~32 in</span>
          </div>

          <div className="p-3 bg-mist/30 border border-line text-left space-y-1">
            <span className="text-[10px] font-mono text-muted uppercase">Ethnic & Kurtas</span>
            <p className="text-base font-mono font-medium text-ink">{sizing.ethnicSize ?? '40'}</p>
            <span className="text-[9px] text-muted block">Chest ~40 in</span>
          </div>

          <div className="p-3 bg-mist/30 border border-line text-left space-y-1">
            <span className="text-[10px] font-mono text-muted uppercase">Footwear</span>
            <p className="text-base font-mono font-medium text-ink">{sizing.shoeSize ?? 'UK 9'}</p>
            <span className="text-[9px] text-muted block">India / UK Size</span>
          </div>
        </div>
      </div>

      {/* Sustainability & Eco-Savings Card */}
      <div className="border border-line bg-paper p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted block">
              Circular Fashion Impact
            </span>
            <h2 className="text-sm font-medium text-ink uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
              <Leaf className="w-4 h-4 text-emerald-600" /> Your Eco-Savings Score
            </h2>
          </div>
          <Badge variant="ok" size="sm">
            Tier 2 Re-Wearer
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          <div className="p-4 bg-emerald-50/40 border border-emerald-200/60 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-800 flex items-center gap-1">
              <Leaf className="w-3.5 h-3.5 text-emerald-600" /> CO₂ Averted
            </span>
            <p className="text-2xl font-mono text-emerald-950 font-light">{eco.co2SavedKg} kg</p>
            <p className="text-[10px] text-muted">Equivalent to driving ~194 km in a gasoline car</p>
          </div>

          <div className="p-4 bg-cyan-50/40 border border-cyan-200/60 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-800 flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-cyan-600" /> Clean Water Saved
            </span>
            <p className="text-2xl font-mono text-cyan-950 font-light">{eco.waterSavedLiters.toLocaleString()} L</p>
            <p className="text-[10px] text-muted">Averted by opting for pre-loved instead of cotton farming</p>
          </div>

          <div className="p-4 bg-purple-50/40 border border-purple-200/60 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-purple-800 flex items-center gap-1">
              <Shirt className="w-3.5 h-3.5 text-purple-600" /> Circular Garments
            </span>
            <p className="text-2xl font-mono text-purple-950 font-light">{eco.garmentsRehomed} Pieces</p>
            <p className="text-[10px] text-muted">Kept in active Bengaluru wardrobe circulation</p>
          </div>
        </div>
      </div>

      {/* Wardrobe Quick Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to={ROUTES.ORDERS}
          className="border border-line bg-paper p-5 space-y-2 hover:border-ink transition-colors block text-left group"
        >
          <div className="flex items-center justify-between text-muted group-hover:text-ink">
            <Package className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <p className="text-sm font-medium text-ink">My Purchases</p>
          <p className="text-[11px] text-muted">Track domestic courier dispatches and past orders.</p>
        </Link>

        <Link
          to={ROUTES.RENTALS}
          className="border border-line bg-paper p-5 space-y-2 hover:border-ink transition-colors block text-left group"
        >
          <div className="flex items-center justify-between text-muted group-hover:text-ink">
            <Calendar className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <p className="text-sm font-medium text-ink">Rental Wardrobe</p>
          <p className="text-[11px] text-muted">View upcoming occasions and scheduled return dates.</p>
        </Link>

        <Link
          to={ROUTES.WISHLIST}
          className="border border-line bg-paper p-5 space-y-2 hover:border-ink transition-colors block text-left group"
        >
          <div className="flex items-center justify-between text-muted group-hover:text-ink">
            <Heart className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <p className="text-sm font-medium text-ink">Saved Wishlist</p>
          <p className="text-[11px] text-muted">Review bookmarked items and price drop alerts.</p>
        </Link>
      </div>
    </div>
  );
};

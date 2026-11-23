import React from 'react';
import { Link } from 'react-router-dom';
import type { SellerProfile } from '@/shared/types';
import { Rating, Badge } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { ShieldCheck, Store, User, ArrowRight } from 'lucide-react';

interface SellerCardProps {
  seller: SellerProfile;
}

export const SellerCard: React.FC<SellerCardProps> = ({ seller }) => {
  const isVerified =
    seller.verification.status === 'auto' || seller.verification.status === 'admin';
  const profileUrl = ROUTES.SELLER_PROFILE.replace(':id', seller.id);

  const verifiedLabel =
    seller.verification.status === 'auto'
      ? seller.salesCount >= 10
        ? 'Verified: 10+ successful sales'
        : 'Verified: registered store'
      : seller.verification.reason ?? 'Admin verified';

  return (
    <div data-testid="seller-card" className="border border-line p-4 sm:p-5 bg-paper">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-full bg-mist border border-line flex items-center justify-center overflow-hidden shrink-0">
          {seller.avatarUrl ? (
            <img src={seller.avatarUrl} alt={seller.displayName} className="w-full h-full object-cover" />
          ) : seller.type === 'store' ? (
            <Store className="w-5 h-5 text-muted" />
          ) : (
            <User className="w-5 h-5 text-muted" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-medium text-ink">{seller.displayName}</h3>
            {isVerified && (
              <span className="flex items-center gap-1 text-[11px] text-ok font-medium" title={verifiedLabel}>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified</span>
              </span>
            )}
            <Badge variant={seller.type === 'store' ? 'verified' : 'mist'} size="sm">
              {seller.type === 'store' ? 'Registered Store' : 'Individual Closet'}
            </Badge>
          </div>
          <p className="text-xs text-muted mt-0.5">{seller.locality}, Bengaluru</p>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              <Rating value={seller.ratingAvg} size="sm" />
              <span className="text-xs font-mono text-ink">({seller.ratingAvg.toFixed(1)})</span>
            </div>
            <span className="text-[11px] text-muted">
              {seller.salesCount} sales · Since {new Date(seller.memberSince).getFullYear()}
            </span>
          </div>
          {seller.bio && (
            <p className="text-xs text-muted mt-2 line-clamp-2">{seller.bio}</p>
          )}
        </div>
      </div>

      <Link
        to={profileUrl}
        data-testid="seller-card-view-store"
        className="mt-4 flex items-center justify-between text-xs uppercase tracking-wider font-medium text-ink hover:text-muted border-t border-line pt-3 transition-colors"
      >
        <span>View Store</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
};


import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { User, SellerProfile } from '@/shared/types';
import { Button, Badge } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { formatINR } from '@/shared/lib/format';
import {
  Store,
  ShieldCheck,
  CreditCard,
  Building2,
  Tag,
  Plus,
  ArrowRight,
  TrendingUp,
  Percent,
} from 'lucide-react';

export interface SellerAccountViewProps {
  user: User;
  sellerProfile?: SellerProfile | null;
}

export const SellerAccountView: React.FC<SellerAccountViewProps> = ({ user, sellerProfile }) => {
  const navigate = useNavigate();

  const bank = user.bankDetails ?? {
    accountName: `${user.name} Designs`,
    bankName: 'HDFC Bank Ltd, HSR Layout Branch',
    accountNumberMasked: '•••• •••• 4892',
    ifsc: 'HDFC0001042',
  };

  const displayName = sellerProfile?.displayName ?? `${user.name}'s Boutique`;
  const rating = sellerProfile?.ratingAvg ?? 4.9;
  const ratingCount = sellerProfile?.ratingCount ?? 38;
  const salesCount = sellerProfile?.salesCount ?? 14;

  return (
    <div className="space-y-6" data-testid="seller-account-view">
      {/* Boutique Identity Card */}
      <div className="border border-line bg-paper p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 bg-mist border border-line flex items-center justify-center font-mono text-lg font-medium text-ink shrink-0">
              <Store className="w-6 h-6 text-ink" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-medium text-ink">{displayName}</h2>
                <Badge variant="verified" size="sm">
                  Verified Boutique
                </Badge>
              </div>
              <p className="text-xs text-muted font-mono">
                {user.locality ?? 'Bengaluru'} · Member since {new Date(user.createdAt).getFullYear()}
              </p>
              <div className="flex items-center gap-3 pt-1 text-xs">
                <span className="font-mono font-medium text-ink">
                  ★ {rating.toFixed(1)} <span className="text-muted font-normal">({ratingCount} reviews)</span>
                </span>
                <span className="text-muted">·</span>
                <span className="font-mono text-muted">{salesCount} Sales Completed</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(ROUTES.SELLER_DASHBOARD)}
              data-testid="seller-hub-btn"
            >
              <span>Seller Hub</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(ROUTES.SELL_NEW)}
              data-testid="list-garment-btn"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> List Garment
            </Button>
          </div>
        </div>

        {/* KYC, Trade Compliance, and Payout Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          {/* KYC Status */}
          <div className="p-4 bg-mist/30 border border-line space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted">
                KYC & Compliance
              </span>
              <ShieldCheck className="w-4 h-4 text-ok" />
            </div>
            <p className="text-sm font-medium text-ink flex items-center gap-1">
              GSTIN Verified
            </p>
            <p className="text-[11px] font-mono text-muted">GST: 29ABCDE1234F1Z5</p>
            <span className="text-[10px] text-ok font-mono block">Trade Licence Approved ✔</span>
          </div>

          {/* Commission Tier */}
          <div className="p-4 bg-mist/30 border border-line space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted">
                Platform Commission
              </span>
              <Percent className="w-4 h-4 text-ink" />
            </div>
            <p className="text-sm font-medium text-ink">8% Discounted Tier</p>
            <p className="text-[11px] text-muted">
              Standard 12% fee reduced by 4% for offering return policy.
            </p>
            <span className="text-[10px] text-ok font-mono block">Active Discount</span>
          </div>

          {/* Upcoming Payout */}
          <div className="p-4 bg-mist/30 border border-line space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted">
                Estimated Next Payout
              </span>
              <TrendingUp className="w-4 h-4 text-ok" />
            </div>
            <p className="text-xl font-mono text-ink font-light">{formatINR(14850)}</p>
            <p className="text-[11px] text-muted font-mono">Cycle: Friday, Weekly NEFT</p>
            <span className="text-[10px] text-muted font-mono block">Cleared for settlement</span>
          </div>
        </div>
      </div>

      {/* Payout & Banking Details */}
      <div className="border border-line bg-paper p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted block">
              Direct Settlement
            </span>
            <h3 className="text-sm font-medium text-ink uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
              <CreditCard className="w-4 h-4 text-ink" /> Linked Bank Account
            </h3>
          </div>
          <Badge variant="ok" size="sm">
            Active Verified Account
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3 bg-mist/20 border border-line space-y-1">
            <span className="text-[10px] text-muted uppercase">Beneficiary Name</span>
            <p className="text-ink font-medium">{bank.accountName}</p>
          </div>
          <div className="p-3 bg-mist/20 border border-line space-y-1">
            <span className="text-[10px] text-muted uppercase">Bank Name</span>
            <p className="text-ink font-medium">{bank.bankName}</p>
          </div>
          <div className="p-3 bg-mist/20 border border-line space-y-1">
            <span className="text-[10px] text-muted uppercase">Account Number</span>
            <p className="text-ink font-medium">{bank.accountNumberMasked}</p>
          </div>
          <div className="p-3 bg-mist/20 border border-line space-y-1">
            <span className="text-[10px] text-muted uppercase">IFSC Code</span>
            <p className="text-ink font-medium">{bank.ifsc}</p>
          </div>
        </div>
      </div>

      {/* Seller Hub Quick Jump */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to={ROUTES.SELLER_LISTINGS}
          className="border border-line bg-paper p-5 space-y-2 hover:border-ink transition-colors block text-left group"
        >
          <div className="flex items-center justify-between text-muted group-hover:text-ink">
            <Tag className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <p className="text-sm font-medium text-ink">Active Garments</p>
          <p className="text-[11px] text-muted">Review live catalog items and AI verification grades.</p>
        </Link>

        <Link
          to={ROUTES.SELLER_ORDERS}
          className="border border-line bg-paper p-5 space-y-2 hover:border-ink transition-colors block text-left group"
        >
          <div className="flex items-center justify-between text-muted group-hover:text-ink">
            <Building2 className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <p className="text-sm font-medium text-ink">Orders to Dispatch</p>
          <p className="text-[11px] text-muted">Generate courier labels and track pickup bookings.</p>
        </Link>

        <Link
          to={ROUTES.SELLER_EARNINGS}
          className="border border-line bg-paper p-5 space-y-2 hover:border-ink transition-colors block text-left group"
        >
          <div className="flex items-center justify-between text-muted group-hover:text-ink">
            <CreditCard className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <p className="text-sm font-medium text-ink">Earnings & GST Invoices</p>
          <p className="text-[11px] text-muted">Download monthly payout statements and tax receipts.</p>
        </Link>
      </div>
    </div>
  );
};

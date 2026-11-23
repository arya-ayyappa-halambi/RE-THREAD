import type { SellerProfile } from '@/shared/types';
import { AUTO_VERIFY_MIN_SALES, AUTO_VERIFY_MIN_RATING } from '@/config/constants';

export interface VerificationBadgeInfo {
  isVerified: boolean;
  type: 'auto-sales' | 'auto-store' | 'admin' | 'none';
  label: string;
  tooltip: string;
}

export function getSellerVerification(seller: SellerProfile): VerificationBadgeInfo {
  // 1. Admin approved verification
  if (seller.verification?.status === 'admin') {
    return {
      isVerified: true,
      type: 'admin',
      label: 'Verified Seller',
      tooltip: 'Verified: Trust & Safety audited storefront',
    };
  }

  // 2. Auto verified: registered store with GST & Trade Licence
  if (seller.type === 'store' && seller.store?.gstin && seller.store?.licenseNo) {
    return {
      isVerified: true,
      type: 'auto-store',
      label: 'Registered Store',
      tooltip: 'Verified: Registered business with valid GST & Trade Licence',
    };
  }

  // 3. Auto verified: successful sales & rating threshold
  if (seller.salesCount >= AUTO_VERIFY_MIN_SALES && seller.ratingAvg >= AUTO_VERIFY_MIN_RATING) {
    return {
      isVerified: true,
      type: 'auto-sales',
      label: 'Top-Rated Seller',
      tooltip: `Verified: ${seller.salesCount}+ successful sales with ${seller.ratingAvg.toFixed(1)} rating`,
    };
  }

  // 4. Default auto flag
  if (seller.verification?.status === 'auto') {
    return {
      isVerified: true,
      type: 'auto-sales',
      label: 'Verified Seller',
      tooltip: 'Verified: Proven high rating & transaction track record',
    };
  }

  return {
    isVerified: false,
    type: 'none',
    label: 'Standard Seller',
    tooltip: seller.verification?.status === 'pending' ? 'Verification Application Pending' : 'Standard Unverified Seller',
  };
}

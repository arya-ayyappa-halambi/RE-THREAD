import type { Listing, User, SellerProfile } from '@/shared/types';
import { db } from '@/services/mock/db';

/**
 * Checks if a user is an administrator of the platform.
 */
export function isUserAdmin(user: User | null | undefined): boolean {
  if (!user) return false;
  return (
    user.role === 'admin' ||
    user.id === 'user-admin' ||
    user.email === 'admin@re-thread.in'
  );
}

/**
 * Determines whether a user is the owner/creator of a garment listing.
 * Checks against user ID, seller profile ID, boutique conventions, email, and known demo personas.
 */
export function isListingOwner(
  listing: Listing | null | undefined,
  user: User | null | undefined
): boolean {
  if (!listing || !user) return false;

  // 1. Direct match: listing.sellerId equals user.id
  if (listing.sellerId === user.id) return true;

  // 2. Profile match: listing.sellerId equals user.sellerProfileId
  if (user.sellerProfileId && listing.sellerId === user.sellerProfileId) return true;

  // 3. Normalized seller ID pattern: listing.sellerId equals `seller-${user.id}`
  if (listing.sellerId === `seller-${user.id}`) return true;

  // 4. Email match
  if (user.email && (listing.sellerId === user.email || listing.sellerId === `seller-${user.email}`)) {
    return true;
  }

  // 5. Demo seller Kavya Sharma
  if (user.id === 'user-kavya' && (listing.sellerId === 'seller-kavya' || listing.sellerId === 'seller-kavya-sharma')) {
    return true;
  }

  // 6. Inspect seller profiles in local database
  try {
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    const seller = sellers.find((s) => s.id === listing.sellerId || s.userId === user.id);
    if (seller && (seller.userId === user.id || (user.sellerProfileId && seller.id === user.sellerProfileId))) {
      return true;
    }
  } catch {
    // Fallback if db is unavailable
  }

  return false;
}

/**
 * Checks if a user has permission to manage (edit metadata or delete) a listing.
 * Both the listing owner AND administrators have management rights.
 */
export function canUserManageListing(
  listing: Listing | null | undefined,
  user: User | null | undefined
): boolean {
  if (!listing || !user) return false;
  return isUserAdmin(user) || isListingOwner(listing, user);
}

/**
 * Checks if a user has permission to edit the price and MRP of a listing.
 * CRITICAL RULE:
 * Only the seller who owns the listing can edit the price.
 * Administrators CANNOT edit another seller's listing price.
 */
export function canUserEditPrice(
  listing: Listing | null | undefined,
  user: User | null | undefined
): boolean {
  if (!listing || !user) return false;
  return isListingOwner(listing, user);
}

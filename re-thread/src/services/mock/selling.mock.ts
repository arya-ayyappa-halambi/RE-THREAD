import { AppError } from '@/shared/types';
import type { SellingContract, ListingDraftData } from '../contracts/selling.contract';
import type { Listing, Bundle, SellerProfile, User } from '@/shared/types';
import { simulateLatency } from './latency';
import { db } from './db';
import { generateId, generateCode } from '@/shared/lib/id';
import { useAuthStore } from '@/stores/auth.store';
import { log } from '@/shared/lib/logger';
import {
  isListingOwner,
  isUserAdmin,
} from '@/shared/lib/listingAuth';
import { INITIAL_LISTINGS } from './seed/listings.seed';

const DRAFT_KEY = 'seller_draft';

function getCurrentUser(): User | null {
  const storeUser = useAuthStore.getState().user;
  if (storeUser) return storeUser;
  const session = db.get<string>('session');
  if (session) {
    const users = db.get<User[]>('users') ?? [];
    return users.find((u) => u.id === session) ?? null;
  }
  return null;
}

export const sellingMock: SellingContract = {
  async saveDraft(data: ListingDraftData): Promise<Listing> {
    await simulateLatency();
    db.set(DRAFT_KEY, data);
    return { id: 'draft', code: 'DRAFT', ...data } as unknown as Listing;
  },

  async createListing(data: ListingDraftData): Promise<Listing> {
    await simulateLatency();
    const authUser = useAuthStore.getState().user;
    const session = db.get<string>('session') || authUser?.id;
    if (!session) throw new AppError('not-authenticated', 'Must be signed in to create a listing.');

    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    let seller = sellers.find((s) => s.userId === session || s.id === session);

    if (!seller) {
      seller = {
        id: `seller-${session}`,
        userId: session,
        displayName: authUser?.name ? `${authUser.name}'s Boutique` : 'My Store',
        type: 'individual',
        locality: authUser?.locality || 'Basavanagudi',
        city: 'Bengaluru',
        ratingAvg: 5.0,
        ratingCount: 0,
        salesCount: 0,
        memberSince: new Date().getFullYear().toString(),
        verification: { status: 'none' },
        boosted: false,
      };
      db.set('sellers', [...sellers, seller]);
    }

    // Ensure user record in db has sellerProfileId linked
    const users = db.get<User[]>('users') ?? [];
    const userIdx = users.findIndex((u) => u.id === session);
    if (userIdx !== -1 && !users[userIdx]!.sellerProfileId) {
      users[userIdx] = { ...users[userIdx]!, sellerProfileId: seller.id };
      db.set('users', users);
    }

    const price = data.price && data.price > 0 ? data.price : 999;
    const mrp = data.mrp && data.mrp > price ? data.mrp : price;
    const now = new Date().toISOString();

    const newListing: Listing & { isUserCreated?: boolean } = {
      id: generateId(),
      code: generateCode(),
      sellerId: seller.id,
      kind: data.kind ?? 'sale',
      title: data.title ?? 'Untitled Item',
      description: data.description ?? 'Quality verified second-hand item.',
      category: (data.category as Listing['category']) ?? 'women',
      type: (data.type as Listing['type']) ?? 'kurta',
      tags: data.tags ?? ['casual'],
      brand: data.brand ?? 'Independent Brand',
      size: data.size ?? 'M',
      condition: (data.condition as Listing['condition']) ?? 'like-new',
      fabric: data.fabric ?? 'Cotton',
      color: data.color ?? 'Black',
      mrp,
      price,
      status: 'live',
      images: data.images && data.images.length > 0 ? data.images : ['https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=700&h=933&q=85'],
      locality: seller.locality,
      occasions: (data.occasions as Listing['occasions']) ?? ['daily'],
      popularity: 150,
      isUserCreated: true,
      measurements: data.measurements ? {
        chest: data.measurements.chest ?? 38,
        waist: data.measurements.waist ?? 32,
        length: data.measurements.length ?? 40,
        shoulder: data.measurements.shoulder ?? 16,
        unit: 'in',
      } : undefined,
      returnPolicy: {
        enabled: data.returnPolicyEnabled ?? false,
        windowDays: data.returnWindowDays ?? 3,
      },
      rental: data.kind === 'rent' ? {
        tiers: data.rentalTiers ?? [{ days: 3, price }, { days: 5, price: Math.round(price * 1.5) }],
        securityDeposit: data.securityDeposit ?? Math.round(price * 2),
        lateFeePerDay: data.lateFeePerDay ?? 300,
        ironedConfirmed: true as const,
        cleanedConfirmed: true as const,
        deliveryModes: ['courier', 'meetup'],
      } : undefined,
      createdAt: now,
    };

    const listings = db.get<Listing[]>('listings') ?? [];
    db.set('listings', [newListing as Listing, ...listings]);
    db.remove(DRAFT_KEY);

    // Notify all open views that a new product has been published
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('rethread:inventory_updated', { detail: [newListing] }));
    }

    return newListing as Listing;
  },

  async updateListing(id: string, data: Partial<ListingDraftData>): Promise<Listing> {
    await simulateLatency();
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new AppError('not-authenticated', 'You must be signed in to modify a listing.');
    }

    const listings = db.get<Listing[]>('listings') ?? [];
    let idx = listings.findIndex((l) => l.id === id);
    let existing: Listing;

    if (idx === -1) {
      // Look in fallback initial listings seed data
      const fallback = INITIAL_LISTINGS.find((l) => l.id === id);
      if (fallback) {
        existing = { ...fallback };
        listings.push(existing);
        idx = listings.length - 1;
      } else {
        throw new AppError('not-found', `Listing ${id} not found.`);
      }
    } else {
      existing = listings[idx]!;
    }

    const isOwner = isListingOwner(existing, currentUser);
    const isAdmin = isUserAdmin(currentUser);

    if (!isOwner && !isAdmin) {
      throw new AppError('permission-denied', 'Only the listing seller or an administrator can edit this listing.');
    }

    // CRITICAL RULE:
    // "admin cannot edit the listing price which is nit of him but he can remove or elete"
    let newPrice = existing.price;
    let newMrp = existing.mrp;
    if (isOwner) {
      // The seller who owns the listing can freely edit their price
      if (data.price !== undefined && data.price > 0) newPrice = data.price;
      if (data.mrp !== undefined) newMrp = data.mrp;
    } else if (isAdmin) {
      // Admin editing someone else's listing: price and MRP modifications are strictly forbidden!
      if (data.price !== undefined && data.price !== existing.price) {
        log.warn('sellingMock', `Admin ${currentUser.id} attempted to alter listing price on listing ${id}. Price edit blocked.`);
      }
      // newPrice and newMrp remain existing.price and existing.mrp
    }

    const updated: Listing = {
      ...existing,
      title: data.title ?? existing.title,
      description: data.description ?? existing.description,
      brand: data.brand ?? existing.brand,
      category: (data.category as any) ?? existing.category,
      type: (data.type as any) ?? existing.type,
      size: data.size ?? existing.size,
      condition: (data.condition as any) ?? existing.condition,
      color: data.color ?? existing.color,
      fabric: data.fabric ?? existing.fabric,
      tags: data.tags ?? existing.tags,
      occasions: (data.occasions as any) ?? existing.occasions,
      status: data.status ?? existing.status,
      returnPolicy: {
        enabled: data.returnPolicyEnabled ?? existing.returnPolicy.enabled,
        windowDays: data.returnWindowDays ?? existing.returnPolicy.windowDays,
      },
      price: newPrice,
      mrp: newMrp,
    };

    listings[idx] = updated;
    db.set('listings', listings);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('rethread:inventory_updated', { detail: [updated] }));
    }

    return updated;
  },

  async deleteListing(id: string): Promise<void> {
    await simulateLatency();
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new AppError('not-authenticated', 'You must be signed in to delete a listing.');
    }

    const listings = db.get<Listing[]>('listings') ?? [];
    const idx = listings.findIndex((l) => l.id === id);

    if (idx !== -1) {
      const existing = listings[idx]!;
      const isOwner = isListingOwner(existing, currentUser);
      const isAdmin = isUserAdmin(currentUser);

      if (!isOwner && !isAdmin) {
        throw new AppError('permission-denied', 'Only the listing seller or an administrator can delete this listing.');
      }

      // Permanently remove listing from database
      const nextListings = listings.filter((l) => l.id !== id);
      db.set('listings', nextListings);
    } else {
      // Listing wasn't cached in local mock storage (e.g. was loaded dynamically from Firestore)
      log.info('sellingMock', `Listing ${id} not found in local cache during delete, skipping local filter.`);
    }

    // Record persistent tombstone so listing never returns on refresh
    const deleted = db.get<string[]>('deleted_listings') ?? [];
    db.set('deleted_listings', [...new Set([...deleted, id])]);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('rethread:inventory_updated', { detail: [] }));
    }
  },

  async setStatus(id: string, status: Listing['status']): Promise<Listing> {
    await simulateLatency();
    const listings = db.get<Listing[]>('listings') ?? [];
    const idx = listings.findIndex((l) => l.id === id);
    if (idx === -1) throw new AppError('not-found', `Listing ${id} not found.`);
    const existing = listings[idx]!;
    const updated: Listing = { ...existing, status };
    listings[idx] = updated;
    db.set('listings', listings);
    return updated;
  },

  async createBundle(listingIds: string[], bundlePrice: number, title: string): Promise<Bundle> {
    await simulateLatency();
    const session = db.get<string>('session');
    if (!session) throw new AppError('not-authenticated', 'Must be signed in.');
    const bundle: Bundle = {
      id: generateId(),
      sellerId: session,
      title,
      listingIds,
      bundlePrice,
      savingsPct: 10,
    };
    const bundles = db.get<Bundle[]>('bundles') ?? [];
    db.set('bundles', [...bundles, bundle]);
    return bundle;
  },
};

import {
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { firestore } from './config';
import type {
  CatalogContract,
  SearchParams,
  SearchResult,
  ReviewListOptions,
  HomeFeeds,
  ActivitySignals,
} from '../contracts/catalog.contract';
import type { Listing, Bundle, Review, Condition, SellerProfile } from '@/shared/types';
import { AppError } from '@/shared/types';
import { catalogMock } from '../mock/catalog.mock';
import { deduplicateListings } from '@/shared/lib/clothingImages';
import { db } from '../mock/db';
import { INITIAL_LISTINGS } from '../mock/seed/listings.seed';
import { VERIFIED_SELLER_BOOST } from '@/config/constants';

function countBy<T extends string>(arr: T[]): { value: T; count: number }[] {
  const counts = new Map<T, number>();
  for (const item of arr) counts.set(item, (counts.get(item) ?? 0) + 1);
  return Array.from(counts.entries()).map(([value, count]) => ({ value, count }));
}

export const catalogFirebase: CatalogContract = {
  async search(params: SearchParams): Promise<SearchResult> {
    try {
      // 1. Fetch deleted tombstones from local storage and Cloud Firestore
      const deletedSet = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
      try {
        const delSnap = await getDocs(collection(firestore, 'deleted_listings'));
        if (!delSnap.empty) {
          delSnap.docs.forEach((d) => deletedSet.add(d.id));
        }
        db.set('deleted_listings', Array.from(deletedSet));
      } catch {
        // Continue if offline
      }

      // 2. Fetch all live and modified listings from Cloud Firestore
      const firestoreDocMap = new Map<string, Listing>();
      try {
        const snap = await getDocs(collection(firestore, 'listings'));
        if (!snap.empty) {
          snap.docs.forEach((d) => {
            const data = d.data() as Listing;
            if (data && data.id && !deletedSet.has(data.id)) {
              firestoreDocMap.set(data.id, data);
            }
          });
        }
      } catch {
        // Continue with base listings if Firestore read fails
      }

      // 3. Fetch sellers from Cloud Firestore and local storage
      const baseSellers = db.get<SellerProfile[]>('sellers') ?? [];
      const sellerMap = new Map<string, SellerProfile>(baseSellers.map((s) => [s.id, s]));
      try {
        const sellerSnap = await getDocs(collection(firestore, 'sellers'));
        if (!sellerSnap.empty) {
          sellerSnap.docs.forEach((d) => {
            const s = d.data() as SellerProfile;
            if (s && s.id) sellerMap.set(s.id, s);
          });
        }
      } catch {
        // Continue with base sellers
      }

      // 4. Gather base listings and purge any deleted ones
      const baseListings = (db.get<Listing[]>('listings') ?? INITIAL_LISTINGS).filter(
        (l) => l && l.id && !deletedSet.has(l.id)
      );

      // 5. Merge base and Firestore items:
      // - Firestore documents take absolute precedence over base listings with same ID
      // - Items in deletedSet are NEVER included
      const mergedMap = new Map<string, Listing>();
      baseListings.forEach((item) => mergedMap.set(item.id, item));
      firestoreDocMap.forEach((item, id) => mergedMap.set(id, item));

      // Filter: only show live items in catalog search, strictly excluding deleted items
      let items = Array.from(mergedMap.values()).filter(
        (l) => !deletedSet.has(l.id) && l.status === 'live'
      );

      // 4. Keyword Query Search
      if (params.q) {
        const queryStr = params.q.toLowerCase().trim();
        items = items.filter(
          (l) =>
            (l.title || '').toLowerCase().includes(queryStr) ||
            (l.brand || '').toLowerCase().includes(queryStr) ||
            (l.code || '').toLowerCase().includes(queryStr) ||
            (l.locality || '').toLowerCase().includes(queryStr) ||
            (l.tags ?? []).some((t) => (t || '').toLowerCase().includes(queryStr)) ||
            (l.description || '').toLowerCase().includes(queryStr)
        );
      }

      // 5. Department & Category Mapping
      if (params.category) {
        const cat = params.category.toLowerCase().trim();
        if (cat === 'women') {
          items = items.filter((l) => l.category === 'women' || l.category === 'unisex');
        } else if (cat === 'men') {
          items = items.filter((l) => l.category === 'men' || l.category === 'unisex');
        } else if (cat === 'unisex') {
          items = items.filter((l) => l.category === 'unisex');
        } else if (cat === 'festive' || cat === 'ethnic') {
          items = items.filter((l) =>
            ['saree', 'kurta', 'lehenga', 'sherwani'].includes(l.type) ||
            (l.occasions ?? []).some((o) => ['festive', 'wedding'].includes(o)) ||
            (l.tags ?? []).some((t) => ['ethnic', 'festive', 'saree', 'kurta', 'lehenga', 'sherwani', 'handloom'].includes(t.toLowerCase()))
          );
        } else if (cat === 'tops') {
          items = items.filter((l) =>
            ['shirt', 'tshirt', 'top', 'sweater', 'kurta'].includes(l.type) ||
            (l.tags ?? []).some((t) => ['top', 'shirt', 'tshirt', 'blouse'].includes(t.toLowerCase()))
          );
        } else if (cat === 'bottoms') {
          items = items.filter((l) =>
            ['jeans', 'trousers', 'shorts', 'skirt'].includes(l.type) ||
            (l.tags ?? []).some((t) => ['jeans', 'bottoms', 'trousers', 'skirt', 'pants'].includes(t.toLowerCase()))
          );
        } else if (cat === 'outerwear') {
          items = items.filter((l) =>
            ['jacket', 'tuxedo', 'suit'].includes(l.type) ||
            (l.tags ?? []).some((t) => ['jacket', 'outerwear', 'coat', 'blazer'].includes(t.toLowerCase()))
          );
        } else if (cat === 'shoes-bags' || cat === 'shoes' || cat === 'bags') {
          items = items.filter((l) =>
            ['shoes', 'bag', 'accessories', 'other'].includes(l.type) ||
            (l.tags ?? []).some((t) => ['shoes', 'bag', 'handbag', 'accessory'].includes(t.toLowerCase()))
          );
        } else {
          items = items.filter((l) =>
            l.category === params.category ||
            (l.tags ?? []).includes(cat) ||
            l.type === cat
          );
        }
      }

      // 6. Sale Filter
      if (params.sale) {
        items = items.filter((l) =>
          l.kind === 'sale' &&
          ((l.mrp && Number(l.mrp) > Number(l.price)) ||
           (l.tags ?? []).some((t) => t.toLowerCase().includes('sale')) ||
           (l.popularity ?? 0) >= 80)
        );
      }

      // 7. Structured Filters
      if (params.type && params.type.length > 0) {
        items = items.filter((l) => params.type!.includes(l.type));
      }
      if (params.brand && params.brand.length > 0) {
        const brandsLower = params.brand.map((b) => b.toLowerCase().trim());
        items = items.filter((l) => brandsLower.includes((l.brand || '').toLowerCase().trim()));
      }
      if (params.size && params.size.length > 0) {
        items = items.filter((l) => params.size!.includes(l.size));
      }
      if (params.condition && params.condition.length > 0) {
        items = items.filter((l) => params.condition!.includes(l.condition));
      }
      if (params.occasion && params.occasion.length > 0) {
        const occs = params.occasion.map((o) => o.toLowerCase());
        const isHoliday = occs.includes('holiday');
        items = items.filter((l) =>
          (l.occasions ?? []).some((o) =>
            occs.includes(o.toLowerCase()) ||
            (isHoliday && ['festive', 'wedding', 'party', 'vacation'].includes(o.toLowerCase()))
          )
        );
      }
      if (params.priceMin !== undefined) {
        items = items.filter((l) => Number(l.price) >= params.priceMin!);
      }
      if (params.priceMax !== undefined) {
        items = items.filter((l) => Number(l.price) <= params.priceMax!);
      }
      if (params.locality) {
        items = items.filter((l) => (l.locality || '').toLowerCase().includes(params.locality!.toLowerCase().trim()));
      }
      if (params.kind) {
        items = items.filter((l) => l.kind === params.kind);
      }
      if (params.returnable) {
        items = items.filter((l) => Boolean(l.returnPolicy?.enabled));
      }
      if (params.verifiedOnly) {
        items = items.filter((l) => {
          const seller = sellerMap.get(l.sellerId);
          return seller?.verification?.status === 'auto' || seller?.verification?.status === 'admin' || seller?.boosted;
        });
      }

      // 8. Strict Deduplication
      const seenTitles = new Set<string>();
      const seenImages = new Set<string>();
      items = items.filter((l) => {
        const titleKey = (l.title || '').toLowerCase().trim();
        const imgKey = l.images?.[0] || '';
        if (seenTitles.has(titleKey)) return false;
        if (imgKey && seenImages.has(imgKey)) return false;
        seenTitles.add(titleKey);
        if (imgKey) seenImages.add(imgKey);
        return true;
      });

      items = deduplicateListings(items);

      // 9. Sorting (with NaN-safe guards)
      const sort = params.sort ?? 'recommended';
      items.sort((a, b) => {
        if (sort === 'newest') {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return timeB - timeA;
        }
        if (sort === 'price-asc') {
          return (Number(a.price) || 0) - (Number(b.price) || 0);
        }
        if (sort === 'price-desc') {
          return (Number(b.price) || 0) - (Number(a.price) || 0);
        }
        if (sort === 'popularity') {
          return (Number(b.popularity) || 0) - (Number(a.popularity) || 0);
        }
        if (sort === 'rating') {
          const ratingA = sellerMap.get(a.sellerId)?.ratingAvg ?? 4.5;
          const ratingB = sellerMap.get(b.sellerId)?.ratingAvg ?? 4.5;
          if (ratingB !== ratingA) return ratingB - ratingA;
          return (Number(b.popularity) || 0) - (Number(a.popularity) || 0);
        }

        // Recommended: popularity boosted by 1.3x if seller is verified, with freshness bonus
        const ageA = a.createdAt ? Date.now() - new Date(a.createdAt).getTime() : Infinity;
        const ageB = b.createdAt ? Date.now() - new Date(b.createdAt).getTime() : Infinity;
        const isANew = ageA < 86400000 * 3 ? 40 : 0;
        const isBNew = ageB < 86400000 * 3 ? 40 : 0;
        const popA = Number(a.popularity) || 75;
        const popB = Number(b.popularity) || 75;
        const aBoost = (sellerMap.get(a.sellerId)?.boosted ? VERIFIED_SELLER_BOOST : 1) * popA + isANew;
        const bBoost = (sellerMap.get(b.sellerId)?.boosted ? VERIFIED_SELLER_BOOST : 1) * popB + isBNew;
        return bBoost - aBoost;
      });

      const pageSize = params.pageSize ?? 20;
      const page = params.page ?? 1;
      const paginated = items.slice((page - 1) * pageSize, page * pageSize);

      return {
        items: paginated,
        total: items.length,
        facets: {
          brands: countBy(items.map((i) => i.brand)),
          sizes: countBy(items.map((i) => i.size)),
          localities: countBy(items.map((i) => i.locality)),
          conditions: countBy(items.map((i) => i.condition as Condition)),
        },
      };
    } catch {
      return catalogMock.search(params);
    }
  },

  async suggest(queryStr: string): Promise<string[]> {
    return catalogMock.suggest(queryStr);
  },

  async getListing(id: string): Promise<Listing> {
    const deletedSet = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    if (deletedSet.has(id)) {
      throw new AppError('not-found', `Listing ${id} has been permanently deleted.`);
    }

    try {
      // 1. Check Cloud Firestore deleted_listings collection
      const delDoc = await getDoc(doc(firestore, 'deleted_listings', id));
      if (delDoc.exists()) {
        deletedSet.add(id);
        db.set('deleted_listings', Array.from(deletedSet));
        throw new AppError('not-found', `Listing ${id} has been permanently deleted.`);
      }

      // 2. Fetch directly from Cloud Firestore listings collection
      const snap = await getDoc(doc(firestore, 'listings', id));
      if (snap.exists()) {
        const item = snap.data() as Listing;
        if ((item.status as any) === 'deleted') {
          throw new AppError('not-found', `Listing ${id} has been permanently deleted.`);
        }
        return item;
      }
    } catch (err: unknown) {
      if (err instanceof AppError) throw err;
    }

    // 3. Fallback: check mock only if definitely NOT deleted
    if (deletedSet.has(id)) {
      throw new AppError('not-found', `Listing ${id} has been permanently deleted.`);
    }

    const mockItem = await catalogMock.getListing(id);
    if (!mockItem || deletedSet.has(mockItem.id)) {
      throw new AppError('not-found', `Listing ${id} not found.`);
    }
    return mockItem;
  },

  async getListingByCode(code: string): Promise<Listing> {
    const deletedSet = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    try {
      const q = query(collection(firestore, 'listings'), where('code', '==', code), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const item = snap.docs[0]!.data() as Listing;
        if (deletedSet.has(item.id) || (item.status as any) === 'deleted') {
          throw new AppError('not-found', `Listing with code ${code} has been deleted.`);
        }
        return item;
      }
    } catch (err: unknown) {
      if (err instanceof AppError) throw err;
    }

    const mockItem = await catalogMock.getListingByCode(code);
    if (!mockItem || deletedSet.has(mockItem.id)) {
      throw new AppError('not-found', `Listing code ${code} not found.`);
    }
    return mockItem;
  },

  async homeFeeds(): Promise<HomeFeeds> {
    const deletedSet = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    try {
      const delSnap = await getDocs(collection(firestore, 'deleted_listings'));
      if (!delSnap.empty) {
        delSnap.docs.forEach((d) => deletedSet.add(d.id));
      }
      db.set('deleted_listings', Array.from(deletedSet));
    } catch {}

    const mockFeeds = await catalogMock.homeFeeds();

    try {
      const col = collection(firestore, 'listings');
      const snap = await getDocs(col);

      // Map Firestore items to overwrite any base copy with latest edits
      const firestoreMap = new Map<string, Listing>();
      if (!snap.empty) {
        snap.docs.forEach((d) => {
          const l = d.data() as Listing;
          if (l && l.id && !deletedSet.has(l.id)) {
            firestoreMap.set(l.id, l);
          }
        });
      }

      const firestoreLive = Array.from(firestoreMap.values()).filter((l) => l.status === 'live');
      const sortedFirestore = [...firestoreLive].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      // Helper to merge and replace with Firestore edited copies
      const syncWithFirestore = (list: Listing[]) =>
        list
          .filter((l) => !deletedSet.has(l.id))
          .map((l) => firestoreMap.get(l.id) ?? l)
          .filter((l) => l.status === 'live');

      const mergedListings = deduplicateListings([
        ...sortedFirestore,
        ...syncWithFirestore(mockFeeds.freshFromSellers),
      ]).filter((l) => !deletedSet.has(l.id) && l.status === 'live');

      return {
        freshFromSellers: mergedListings.slice(0, 16),
        forYou: deduplicateListings([...sortedFirestore, ...syncWithFirestore(mockFeeds.forYou)])
          .filter((l) => !deletedSet.has(l.id) && l.status === 'live')
          .slice(0, 8),
        trending: deduplicateListings(
          [...mergedListings].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
        )
          .filter((l) => !deletedSet.has(l.id) && l.status === 'live')
          .slice(0, 8),
        rentSpotlight: deduplicateListings(mergedListings.filter((l) => l.kind === 'rent'))
          .filter((l) => !deletedSet.has(l.id) && l.status === 'live')
          .slice(0, 8),
        bundles: mockFeeds.bundles,
      };
    } catch {
      return {
        freshFromSellers: mockFeeds.freshFromSellers.filter((l) => !deletedSet.has(l.id)),
        forYou: mockFeeds.forYou.filter((l) => !deletedSet.has(l.id)),
        trending: mockFeeds.trending.filter((l) => !deletedSet.has(l.id)),
        rentSpotlight: mockFeeds.rentSpotlight.filter((l) => !deletedSet.has(l.id)),
        bundles: mockFeeds.bundles,
      };
    }
  },

  async forYou(activity: ActivitySignals): Promise<Listing[]> {
    const deletedSet = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    try {
      const delSnap = await getDocs(collection(firestore, 'deleted_listings'));
      if (!delSnap.empty) {
        delSnap.docs.forEach((d) => deletedSet.add(d.id));
      }
      db.set('deleted_listings', Array.from(deletedSet));
    } catch {}

    const mockForYou = (await catalogMock.forYou(activity)).filter((l) => !deletedSet.has(l.id));

    try {
      const col = collection(firestore, 'listings');
      const snap = await getDocs(col);
      if (snap.empty) return deduplicateListings(mockForYou).slice(0, 8);

      const firestoreListings = snap.docs
        .map((d) => d.data() as Listing)
        .filter((l) => l.status === 'live' && !deletedSet.has(l.id));

      const matchedFirestore = firestoreListings.filter((l) => {
        const catMatch =
          activity.viewedCategories.length === 0 || activity.viewedCategories.includes(l.category);
        const occMatch =
          activity.viewedOccasions.length === 0 ||
          l.occasions.some((o) => activity.viewedOccasions.includes(o));
        return catMatch || occMatch;
      });

      return deduplicateListings([...matchedFirestore, ...mockForYou])
        .filter((l) => !deletedSet.has(l.id) && l.status === 'live')
        .slice(0, 8);
    } catch {
      return deduplicateListings(mockForYou)
        .filter((l) => !deletedSet.has(l.id))
        .slice(0, 8);
    }
  },

  async similarByImage(file: File): Promise<Listing[]> {
    const deletedSet = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    const items = await catalogMock.similarByImage(file);
    return items.filter((l) => !deletedSet.has(l.id));
  },

  async relatedTo(id: string): Promise<Listing[]> {
    const deletedSet = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    const items = await catalogMock.relatedTo(id);
    return items.filter((l) => !deletedSet.has(l.id) && l.status === 'live');
  },

  async getBundles(): Promise<Bundle[]> {
    return catalogMock.getBundles();
  },

  async getReviews(listingId: string, opts?: ReviewListOptions): Promise<{ items: Review[]; total: number }> {
    return catalogMock.getReviews(listingId, opts);
  },
};

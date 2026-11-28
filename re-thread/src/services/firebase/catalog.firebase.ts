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
import type { Listing, Bundle, Review, Condition } from '@/shared/types';
import { catalogMock } from '../mock/catalog.mock';
import { deduplicateListings } from '@/shared/lib/clothingImages';

function countBy<T extends string>(arr: T[]): { value: T; count: number }[] {
  const counts = new Map<T, number>();
  for (const item of arr) counts.set(item, (counts.get(item) ?? 0) + 1);
  return Array.from(counts.entries()).map(([value, count]) => ({ value, count }));
}

export const catalogFirebase: CatalogContract = {
  async search(params: SearchParams): Promise<SearchResult> {
    const mockResult = await catalogMock.search(params);
    try {
      const col = collection(firestore, 'listings');
      const snap = await getDocs(col);

      if (snap.empty) {
        return mockResult;
      }

      const firestoreItems = snap.docs
        .map((d) => d.data() as Listing)
        .filter((l) => l.status === 'live');

      // Merge listings: Cloud Firestore community uploads take top priority
      const mergedMap = new Map<string, Listing>();
      firestoreItems.forEach((item) => mergedMap.set(item.id, item));
      mockResult.items.forEach((item) => {
        if (!mergedMap.has(item.id)) mergedMap.set(item.id, item);
      });

      let items = Array.from(mergedMap.values());

      if (params.q) {
        const queryStr = params.q.toLowerCase().trim();
        items = items.filter(
          (l) =>
            l.title.toLowerCase().includes(queryStr) ||
            l.brand.toLowerCase().includes(queryStr) ||
            l.code.toLowerCase().includes(queryStr) ||
            l.locality.toLowerCase().includes(queryStr) ||
            l.tags.some((t) => t.toLowerCase().includes(queryStr))
        );
      }

      // Department & Category mapping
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
            l.occasions.some((o) => ['festive', 'wedding'].includes(o)) ||
            l.tags.some((t) => ['ethnic', 'festive', 'saree', 'kurta', 'lehenga', 'sherwani', 'handloom'].includes(t.toLowerCase()))
          );
        } else if (cat === 'tops') {
          items = items.filter((l) => ['shirt', 'tshirt', 'top', 'sweater', 'kurta'].includes(l.type));
        } else if (cat === 'bottoms') {
          items = items.filter((l) => ['jeans', 'trousers', 'shorts', 'skirt'].includes(l.type));
        } else if (cat === 'outerwear') {
          items = items.filter((l) => ['jacket', 'tuxedo', 'suit'].includes(l.type));
        } else if (cat === 'shoes-bags' || cat === 'shoes' || cat === 'bags') {
          items = items.filter((l) => ['shoes', 'bag', 'accessory'].includes(l.type));
        } else {
          items = items.filter((l) => l.category === params.category || l.tags.includes(cat));
        }
      }
      if (params.type && params.type.length > 0) items = items.filter((l) => params.type!.includes(l.type));
      if (params.brand && params.brand.length > 0) items = items.filter((l) => params.brand!.includes(l.brand));
      if (params.size && params.size.length > 0) items = items.filter((l) => params.size!.includes(l.size));
      if (params.condition && params.condition.length > 0) items = items.filter((l) => params.condition!.includes(l.condition));
      if (params.occasion && params.occasion.length > 0) {
        items = items.filter((l) => l.occasions.some((o) => params.occasion!.includes(o)));
      }
      if (params.priceMin !== undefined) items = items.filter((l) => l.price >= params.priceMin!);
      if (params.priceMax !== undefined) items = items.filter((l) => l.price <= params.priceMax!);
      if (params.locality) items = items.filter((l) => l.locality.toLowerCase() === params.locality!.toLowerCase());
      if (params.kind) items = items.filter((l) => l.kind === params.kind);
      if (params.returnable) items = items.filter((l) => l.returnPolicy.enabled);

      // Strict deduplication of items and photography
      items = deduplicateListings(items);

      const sort = params.sort ?? 'recommended';
      items.sort((a, b) => {
        if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sort === 'price-asc') return a.price - b.price;
        if (sort === 'price-desc') return b.price - a.price;
        if (sort === 'popularity') return b.popularity - a.popularity;
        const aAge = Date.now() - new Date(a.createdAt).getTime();
        const bAge = Date.now() - new Date(b.createdAt).getTime();
        const isANew = aAge < 86400000 * 3 ? 500 : 0;
        const isBNew = bAge < 86400000 * 3 ? 500 : 0;
        return (b.popularity + isBNew) - (a.popularity + isANew);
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
      return mockResult;
    }
  },

  async suggest(queryStr: string): Promise<string[]> {
    return catalogMock.suggest(queryStr);
  },

  async getListing(id: string): Promise<Listing> {
    try {
      const snap = await getDoc(doc(firestore, 'listings', id));
      if (snap.exists()) return snap.data() as Listing;
    } catch {
      // fallback
    }
    return catalogMock.getListing(id);
  },

  async getListingByCode(code: string): Promise<Listing> {
    try {
      const q = query(collection(firestore, 'listings'), where('code', '==', code), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) return snap.docs[0]!.data() as Listing;
    } catch {
      // fallback
    }
    return catalogMock.getListingByCode(code);
  },

  async homeFeeds(): Promise<HomeFeeds> {
    const mockFeeds = await catalogMock.homeFeeds();
    try {
      const col = collection(firestore, 'listings');
      const snap = await getDocs(col);

      if (snap.empty) {
        return mockFeeds;
      }

      const firestoreListings = snap.docs
        .map((d) => d.data() as Listing)
        .filter((l) => l.status === 'live');

      // Sort Firestore live listings by newest first so real community uploads lead the feed
      const sortedFirestore = [...firestoreListings].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      // Real community seller listings from Cloud Firestore TAKE TOP PRIORITY at the front!
      const localListings = mockFeeds.freshFromSellers;
      const mergedListings = deduplicateListings([
        ...sortedFirestore,
        ...localListings,
      ]);

      return {
        freshFromSellers: mergedListings.slice(0, 16),
        forYou: deduplicateListings([...sortedFirestore, ...mockFeeds.forYou]).slice(0, 8),
        trending: deduplicateListings([...mergedListings].sort((a, b) => b.popularity - a.popularity)).slice(0, 8),
        rentSpotlight: deduplicateListings(mergedListings.filter((l) => l.kind === 'rent')).slice(0, 8),
        bundles: mockFeeds.bundles,
      };
    } catch {
      return mockFeeds;
    }
  },

  async forYou(activity: ActivitySignals): Promise<Listing[]> {
    const mockForYou = await catalogMock.forYou(activity);
    try {
      const col = collection(firestore, 'listings');
      const snap = await getDocs(col);
      if (snap.empty) return deduplicateListings(mockForYou).slice(0, 8);

      const firestoreListings = snap.docs
        .map((d) => d.data() as Listing)
        .filter((l) => l.status === 'live');

      // Match Firestore listings against user signals
      const matchedFirestore = firestoreListings.filter((l) => {
        const catMatch = activity.viewedCategories.length === 0 || activity.viewedCategories.includes(l.category);
        const occMatch = activity.viewedOccasions.length === 0 || l.occasions.some((o) => activity.viewedOccasions.includes(o));
        return catMatch || occMatch;
      });

      // Real community items take priority in recommendations
      return deduplicateListings([
        ...matchedFirestore,
        ...mockForYou,
      ]).slice(0, 8);
    } catch {
      return deduplicateListings(mockForYou).slice(0, 8);
    }
  },

  async similarByImage(file: File): Promise<Listing[]> {
    return catalogMock.similarByImage(file);
  },

  async relatedTo(id: string): Promise<Listing[]> {
    return catalogMock.relatedTo(id);
  },

  async getBundles(): Promise<Bundle[]> {
    return catalogMock.getBundles();
  },

  async getReviews(listingId: string, opts?: ReviewListOptions): Promise<{ items: Review[]; total: number }> {
    return catalogMock.getReviews(listingId, opts);
  },
};

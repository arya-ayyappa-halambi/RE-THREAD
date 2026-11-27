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

function countBy<T extends string>(arr: T[]): { value: T; count: number }[] {
  const counts = new Map<T, number>();
  for (const item of arr) counts.set(item, (counts.get(item) ?? 0) + 1);
  return Array.from(counts.entries()).map(([value, count]) => ({ value, count }));
}

export const catalogFirebase: CatalogContract = {
  async search(params: SearchParams): Promise<SearchResult> {
    try {
      const col = collection(firestore, 'listings');
      const snap = await getDocs(col);

      if (snap.empty) {
        // Fallback to mock catalog if Firestore collection hasn't been seeded yet
        return catalogMock.search(params);
      }

      let items = snap.docs.map((d) => d.data() as Listing).filter((l) => l.status === 'live');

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

      if (params.category) items = items.filter((l) => l.category === params.category);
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

      const sort = params.sort ?? 'recommended';
      items.sort((a, b) => {
        if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sort === 'price-asc') return a.price - b.price;
        if (sort === 'price-desc') return b.price - a.price;
        if (sort === 'popularity') return b.popularity - a.popularity;
        const isANew = Date.now() - new Date(a.createdAt).getTime() < 86400000 ? 40 : 0;
        const isBNew = Date.now() - new Date(b.createdAt).getTime() < 86400000 ? 40 : 0;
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
      return catalogMock.search(params);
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
    try {
      const col = collection(firestore, 'listings');
      const snap = await getDocs(col);
      if (snap.empty) {
        return catalogMock.homeFeeds();
      }
      const listings = snap.docs
        .map((d) => d.data() as Listing)
        .filter((l) => l.status === 'live');

      return {
        freshFromSellers: [...listings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8),
        forYou: listings.slice(0, 6),
        trending: [...listings].sort((a, b) => b.popularity - a.popularity).slice(0, 8),
        rentSpotlight: listings.filter((l) => l.kind === 'rent').slice(0, 6),
        bundles: await catalogMock.getBundles(),
      };
    } catch {
      return catalogMock.homeFeeds();
    }
  },

  async forYou(activity: ActivitySignals): Promise<Listing[]> {
    return catalogMock.forYou(activity);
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

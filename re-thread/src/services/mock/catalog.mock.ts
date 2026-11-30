import { AppError, type SellerProfile } from '@/shared/types';
import type {
  CatalogContract,
  SearchParams,
  SearchResult,
  ReviewListOptions,
  HomeFeeds,
  ActivitySignals,
} from '../contracts/catalog.contract';
import type { Listing, Bundle, Review } from '@/shared/types';
import { simulateLatency } from './latency';
import { db } from './db';
import { log } from '@/shared/lib/logger';
import { VERIFIED_SELLER_BOOST } from '@/config/constants';
import { deduplicateListings } from '@/shared/lib/clothingImages';

const NS = 'catalog';

function countBy<T extends string>(arr: T[]): { value: T; count: number }[] {
  const counts = new Map<T, number>();
  for (const item of arr) counts.set(item, (counts.get(item) ?? 0) + 1);
  return Array.from(counts.entries()).map(([value, count]) => ({ value, count }));
}

export const catalogMock: CatalogContract = {
  async search(params: SearchParams): Promise<SearchResult> {
    await simulateLatency();
    log.info(NS, 'search', params);
    const listings = db.get<Listing[]>('listings') ?? [];
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    const sellerMap = new Map(sellers.map((s) => [s.id, s]));
    const deleted = new Set<string>(db.get<string[]>('deleted_listings') ?? []);

    let items = listings.filter((l) => l.status === 'live' && !deleted.has(l.id));

    // Keyword matching
    if (params.q) {
      const query = params.q.toLowerCase().trim();
      items = items.filter(
        (l) =>
          l.title.toLowerCase().includes(query) ||
          l.brand.toLowerCase().includes(query) ||
          l.code.toLowerCase().includes(query) ||
          l.locality.toLowerCase().includes(query) ||
          l.tags.some((t) => t.toLowerCase().includes(query))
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
        items = items.filter((l) => l.category === params.category || (l.tags ?? []).includes(cat) || l.type === cat);
      }
    }

    if (params.sale) {
      items = items.filter((l) =>
        l.kind === 'sale' &&
        ((l.mrp && Number(l.mrp) > Number(l.price)) ||
         (l.tags ?? []).some((t) => t.toLowerCase().includes('sale')) ||
         (l.popularity ?? 0) >= 80)
      );
    }

    if (params.type && params.type.length > 0) items = items.filter((l) => params.type!.includes(l.type));
    if (params.brand && params.brand.length > 0) {
      const brandsLower = params.brand.map((b) => b.toLowerCase().trim());
      items = items.filter((l) => brandsLower.includes((l.brand || '').toLowerCase().trim()));
    }
    if (params.size && params.size.length > 0) items = items.filter((l) => params.size!.includes(l.size));
    if (params.condition && params.condition.length > 0) items = items.filter((l) => params.condition!.includes(l.condition));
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
    if (params.priceMin !== undefined) items = items.filter((l) => Number(l.price) >= params.priceMin!);
    if (params.priceMax !== undefined) items = items.filter((l) => Number(l.price) <= params.priceMax!);
    if (params.locality) items = items.filter((l) => (l.locality || '').toLowerCase().includes(params.locality!.toLowerCase().trim()));
    if (params.kind) items = items.filter((l) => l.kind === params.kind);
    if (params.returnable) items = items.filter((l) => Boolean(l.returnPolicy?.enabled));
    if (params.verifiedOnly) {
      items = items.filter((l) => {
        const seller = sellerMap.get(l.sellerId);
        return seller?.verification?.status === 'auto' || seller?.verification?.status === 'admin' || seller?.boosted;
      });
    }

    // Strict deduplication by Title and Image to prevent duplicate product cards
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

    // Strict deduplication of items and photography
    items = deduplicateListings(items);

    // Sorting
    const sort = params.sort ?? 'recommended';
    items.sort((a, b) => {
      if (sort === 'newest') {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      }
      if (sort === 'price-asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
      if (sort === 'price-desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
      if (sort === 'popularity') return (Number(b.popularity) || 0) - (Number(a.popularity) || 0);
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
        conditions: countBy(items.map((i) => i.condition)),
      },
    };
  },

  async suggest(query: string): Promise<string[]> {
    await simulateLatency();
    const q = query.toLowerCase().trim();
    if (!q) return [];
    const listings = db.get<Listing[]>('listings') ?? [];
    const suggestions = new Set<string>();

    for (const l of listings) {
      if (l.title.toLowerCase().includes(q)) suggestions.add(l.title);
      if (l.brand.toLowerCase().includes(q)) suggestions.add(l.brand);
      if (l.code.toLowerCase().includes(q)) suggestions.add(l.code);
      if (suggestions.size >= 8) break;
    }
    return Array.from(suggestions);
  },

  async getListing(id: string): Promise<Listing> {
    await simulateLatency();
    const deleted = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    if (deleted.has(id)) throw new AppError('not-found', `Listing ${id} not found.`);
    const listings = db.get<Listing[]>('listings') ?? [];
    const listing = listings.find((l) => l.id === id && !deleted.has(l.id));
    if (!listing) throw new AppError('not-found', `Listing ${id} not found.`);
    return listing;
  },

  async getListingByCode(code: string): Promise<Listing> {
    await simulateLatency();
    const deleted = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    const listings = db.get<Listing[]>('listings') ?? [];
    const listing = listings.find((l) => l.code === code && !deleted.has(l.id));
    if (!listing) throw new AppError('not-found', `Listing code ${code} not found.`);
    return listing;
  },

  async homeFeeds(): Promise<HomeFeeds> {
    await simulateLatency();
    const deleted = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    const allLive = (db.get<Listing[]>('listings') ?? []).filter((l) => l.status === 'live' && !deleted.has(l.id));
    const userUploaded = allLive.filter((l: any) =>
      Boolean(l.isUserCreated) ||
      l.images?.some((img: string) => img.includes('cloudinary.com') || img.startsWith('blob:') || img.startsWith('data:')) ||
      (l.sellerId && !['seller-kavya', 'seller-priya', 'seller-rahul', 'seller-ananya', 'seller-rohan', 'seller-thread-co', 'seller-heritage-silk', 'seller-tuxedo-house', 'seller-festive-closet'].includes(l.sellerId) && !l.sellerId.endsWith('-boutique'))
    );
    const nonUser = allLive.filter((l) => !userUploaded.some((u) => u.id === l.id));
    const rawListings = [...userUploaded, ...nonUser];
    const listings = deduplicateListings(rawListings);
    const bundles = db.get<Bundle[]>('bundles') ?? [];
    return {
      freshFromSellers: listings.slice(0, 10),
      forYou: listings.slice(0, 8),
      trending: deduplicateListings([...rawListings].sort((a, b) => b.popularity - a.popularity)).slice(0, 8),
      rentSpotlight: deduplicateListings(rawListings.filter((l) => l.kind === 'rent')).slice(0, 8),
      bundles: bundles.slice(0, 6),
    };
  },

  async forYou(activity: ActivitySignals): Promise<Listing[]> {
    await simulateLatency();
    const listings = (db.get<Listing[]>('listings') ?? []).filter((l) => l.status === 'live');
    const hasCategory = activity.viewedCategories.length > 0;
    const hasBrand = activity.viewedBrands.length > 0;
    const hasOccasion = activity.viewedOccasions.length > 0;
    const hasSize = Boolean(activity.preferredSize);

    if (!hasCategory && !hasBrand && !hasOccasion && !hasSize) {
      return deduplicateListings([...listings].sort((a, b) => b.popularity - a.popularity)).slice(0, 8);
    }

    const matched = listings.filter(
      (l) =>
        (hasCategory && activity.viewedCategories.includes(l.category)) ||
        (hasBrand && activity.viewedBrands.includes(l.brand)) ||
        (hasOccasion && l.occasions.some((o) => activity.viewedOccasions.includes(o))) ||
        (hasSize && l.size === activity.preferredSize)
    );

    if (matched.length > 0) {
      const topCat = activity.viewedCategories[0];
      const topBrand = activity.viewedBrands[0];
      matched.sort((a, b) => {
        const aScore =
          (a.category === topCat ? 4 : 0) +
          (a.brand === topBrand ? 3 : 0) +
          (activity.preferredSize && a.size === activity.preferredSize ? 3 : 0);
        const bScore =
          (b.category === topCat ? 4 : 0) +
          (b.brand === topBrand ? 3 : 0) +
          (activity.preferredSize && b.size === activity.preferredSize ? 3 : 0);
        return bScore - aScore;
      });
      return deduplicateListings(matched).slice(0, 8);
    }

    return deduplicateListings([...listings].sort((a, b) => b.popularity - a.popularity)).slice(0, 8);
  },

  async similarByImage(file: File): Promise<Listing[]> {
    await simulateLatency();
    const listings = (db.get<Listing[]>('listings') ?? []).filter((l) => l.status === 'live');
    const name = file.name.toLowerCase();
    const matched = listings.filter(
      (l) =>
        name.includes(l.category) ||
        name.includes(l.type) ||
        name.includes(l.color.toLowerCase()) ||
        name.includes(l.brand.toLowerCase())
    );
    if (matched.length >= 2) {
      return matched.slice(0, 6);
    }
    return listings.slice(0, 6);
  },

  async relatedTo(id: string): Promise<Listing[]> {
    await simulateLatency();
    const listings = (db.get<Listing[]>('listings') ?? []).filter((l) => l.status === 'live');
    const current = listings.find((l) => l.id === id);
    if (!current) return listings.slice(0, 4);
    return listings
      .filter((l) => l.id !== id && (l.sellerId === current.sellerId || l.category === current.category))
      .slice(0, 6);
  },

  async getBundles(): Promise<Bundle[]> {
    await simulateLatency();
    return db.get<Bundle[]>('bundles') ?? [];
  },

  async getReviews(listingId: string, _opts?: ReviewListOptions): Promise<{ items: Review[]; total: number }> {
    await simulateLatency();
    const reviews = db.get<Review[]>('reviews') ?? [];
    const items = reviews.filter((r) => r.listingId === listingId);
    return { items, total: items.length };
  },
};

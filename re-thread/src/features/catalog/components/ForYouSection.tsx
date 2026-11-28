import React, { useEffect, useState } from 'react';
import { catalog } from '@/services';
import type { Listing } from '@/shared/types';
import { useActivityStore } from '@/stores/activity.store';
import { useAuthStore } from '@/stores/auth.store';
import { ProductCard } from './ProductCard';
import { Carousel, Skeleton } from '@/shared/ui';
import { Sparkles } from 'lucide-react';
import { deduplicateListings } from '@/shared/lib/clothingImages';

export const ForYouSection: React.FC = () => {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  const { viewedCategories, viewedBrands, viewedOccasions, searches, consentGiven } = useActivityStore();
  const { user } = useAuthStore();

  const loadFeed = () => {
    setLoading(true);
    const userCategories = user?.interests?.categories ?? [];
    const userOccasions = user?.interests?.occasions ?? [];

    const signals = {
      viewedCategories: userCategories.length > 0 ? userCategories : (consentGiven ? viewedCategories : []),
      viewedBrands: consentGiven ? viewedBrands : [],
      viewedOccasions: userOccasions.length > 0 ? userOccasions : (consentGiven ? viewedOccasions : []),
      searches: consentGiven ? searches : [],
      preferredSize: user?.sizing?.topSize,
    };

    catalog.forYou(signals)
      .then((res) => {
        setItems(deduplicateListings(res));
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadFeed();
    const onInventoryUpdate = () => loadFeed();
    window.addEventListener('rethread:inventory_updated', onInventoryUpdate);
    return () => {
      window.removeEventListener('rethread:inventory_updated', onInventoryUpdate);
    };
  }, [viewedCategories, viewedBrands, viewedOccasions, searches, consentGiven, user]);

  const userFirstName = user?.name ? user.name.split(' ')[0] : null;
  const preferredCategory = user?.interests?.categories?.[0];
  const sizingNote = user?.sizing?.topSize ? ` · Size ${user.sizing.topSize}` : '';

  const getReasonCaption = (item: Listing): string => {
    if (user?.sizing?.topSize && item.size === user.sizing.topSize) {
      return `Matches your Size ${user.sizing.topSize}`;
    }
    if (viewedBrands.includes(item.brand)) {
      return `Because you viewed ${item.brand}`;
    }
    if (user?.interests?.categories?.includes(item.category)) {
      return `Curated for your ${item.category}'s style`;
    }
    if (viewedCategories.includes(item.category)) {
      return `Because you viewed ${item.category}'s`;
    }
    const matchedOccasion = item.occasions.find((o) => (user?.interests?.occasions ?? viewedOccasions).includes(o));
    if (matchedOccasion) {
      return `Perfect for ${matchedOccasion}`;
    }
    return 'Trending in Bengaluru';
  };

  if (loading) {
    return (
      <section className="py-12 max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="h-6 w-48 bg-line mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="aspect-[3/4] w-full" />
          ))}
        </div>
      </section>
    );
  }

  if (!items.length) return null;

  return (
    <section data-testid="for-you-section" className="py-12 border-b border-line bg-mist/20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-line gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs uppercase font-mono tracking-widest text-muted mb-1">
              <Sparkles className="w-3.5 h-3.5 text-ink" />
              <span>{userFirstName ? `Personalized For ${userFirstName}` : 'Personalized Edit'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-ink uppercase">
              Curated For You
            </h2>
          </div>
          <p className="text-xs text-muted max-w-xs sm:text-right">
            {userFirstName
              ? `Tailored to your ${preferredCategory ? `${preferredCategory}'s` : ''} wardrobe${sizingNote}`
              : viewedCategories.length || viewedBrands.length
              ? 'Refined using your recent browsing preferences'
              : 'Trending garments handpicked for you'}
          </p>
        </div>

        <Carousel
          slideClassName="flex-[0_0_80%] sm:flex-[0_0_45%] md:flex-[0_0_30%] lg:flex-[0_0_25%]"
          data-testid="for-you-carousel"
        >
          {deduplicateListings(items).slice(0, 8).map((listing) => (
            <div key={listing.id}>
              <div className="mb-2 px-2 py-1 bg-paper border border-line text-[10px] font-mono uppercase tracking-wider text-muted truncate">
                {getReasonCaption(listing)}
              </div>
              <ProductCard listing={listing} />
            </div>
          ))}
        </Carousel>
      </div>
    </section>
  );
};


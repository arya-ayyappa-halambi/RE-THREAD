import React from 'react';
import type { Listing } from '@/shared/types';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { Carousel } from '@/shared/ui';

interface RelatedCarouselProps {
  listings: Listing[];
  eyebrow: string;
  title: string;
  testId?: string;
}

export const RelatedCarousel: React.FC<RelatedCarouselProps> = ({
  listings,
  eyebrow,
  title,
  testId = 'related-carousel',
}) => {
  if (listings.length === 0) return null;

  return (
    <section data-testid={testId} className="mt-12 pt-8 border-t border-line">
      <div className="mb-6">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">{eyebrow}</span>
        <h2 className="text-lg sm:text-xl font-light uppercase tracking-wide text-ink mt-0.5">
          {title}
        </h2>
      </div>
      <Carousel slideClassName="flex-[0_0_75%] sm:flex-[0_0_45%] md:flex-[0_0_30%] lg:flex-[0_0_25%]">
        {listings.map((listing) => (
          <ProductCard key={listing.id} listing={listing} />
        ))}
      </Carousel>
    </section>
  );
};


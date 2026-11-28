import React, { useState } from 'react';
import { ImageWithFallback } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { resolveListingImages } from '@/shared/lib/clothingImages';
import type { ClothingType } from '@/shared/types';

interface ProductGalleryProps {
  images: string[];
  title: string;
  type?: ClothingType;
  id?: string;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ images, title, type, id }) => {
  const [active, setActive] = useState(0);
  const safeImages = resolveListingImages(images, title, type, id);

  return (
    <div data-testid="product-gallery" className="flex flex-col sm:flex-row gap-3">
      {/* Thumbnail strip */}
      {safeImages.length > 1 && (
        <div className="flex sm:flex-col gap-2 order-2 sm:order-1 overflow-x-auto sm:overflow-y-auto sm:max-h-[600px] no-scrollbar">
          {safeImages.map((src, idx) => (
            <button
              key={idx}
              type="button"
              data-testid={`gallery-thumb-${idx}`}
              onClick={() => setActive(idx)}
              className={cn(
                'shrink-0 w-16 h-20 sm:w-20 sm:h-24 overflow-hidden border-2 transition-colors',
                active === idx ? 'border-ink' : 'border-transparent hover:border-muted'
              )}
              aria-label={`View image ${idx + 1}`}
            >
              <ImageWithFallback
                src={src}
                alt={`${title} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main image */}
      <div className="flex-1 order-1 sm:order-2 aspect-[3/4] sm:aspect-auto sm:min-h-[520px] max-h-[680px] overflow-hidden bg-mist">
        <ImageWithFallback
          src={safeImages[active] ?? ''}
          alt={title}
          data-testid="gallery-main-image"
          className="w-full h-full object-cover object-center"
        />
      </div>
    </div>
  );
};


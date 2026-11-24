/**
 * Editorial & layout image resolution for RE-THREAD.
 * Provides high-quality Unsplash fashion photography for all categories,
 * banners, stories, and editorial placements.
 */
import { getAppropriateImage } from './clothingImages';

const EDITORIAL_SEEDS: Record<string, string> = {
  // Category tiles
  'cat-women': 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=600&h=800&q=80',
  'cat-men': 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&h=800&q=80',
  'cat-ethnic': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&h=800&q=80',
  'cat-outerwear': 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&h=800&q=80',
  'cat-suits': 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&h=800&q=80',
  'cat-bags': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&h=800&q=80',

  // Promos and banners
  'editorial-hero-fashion': 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&h=900&q=80',
  'promo-vintage-arrivals': 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&h=600&q=80',
  'promo-rent-tuxedos': 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&h=600&q=80',
  'promo-sell-closet': 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&h=600&q=80',
  'quote-product-saree': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&h=500&q=80',
  'editorial-portrait-testimonial': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&h=800&q=80',

  // Navigation mega menu
  'mega-buy-1': 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=600&h=800&q=80',
  'mega-buy-2': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&h=800&q=80',
  'mega-rent-1': 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=600&h=800&q=80',
  'mega-rent-2': 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&h=800&q=80',

  // Stories
  'story-1': 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&h=600&q=80',
  'story-2': 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&h=600&q=80',
  'story-3': 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&h=600&q=80',
  'story-4': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&h=600&q=80',
};

/**
 * Returns a high-quality fashion image URL matching the seed or garment description.
 */
export function getImageUrl(seed: string | number, _w = 400, _h = 500): string {
  const seedStr = String(seed);

  // Exact editorial match
  if (EDITORIAL_SEEDS[seedStr]) {
    return EDITORIAL_SEEDS[seedStr]!;
  }

  // Fallback to intelligent clothing mapper
  return getAppropriateImage(seedStr);
}

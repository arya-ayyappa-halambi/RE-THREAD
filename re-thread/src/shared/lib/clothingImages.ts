/**
 * Clothing-specific stock image URLs per ClothingType.
 * Uses curated Unsplash CDN photo IDs for reliable, type-appropriate images.
 * Banner/editorial images still use getImageUrl (picsum scenery).
 */
import type { ClothingType } from '@/shared/types';

// Each type maps to 2–4 curated Unsplash photo IDs
const CLOTHING_PHOTOS: Record<ClothingType, string[]> = {
  kurta: [
    'https://images.unsplash.com/photo-1590735213920-68192a487bc2?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1619603364919-13f9c09c4255?w=600&h=800&fit=crop',
  ],
  saree: [
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=800&fit=crop',
  ],
  lehenga: [
    'https://images.unsplash.com/photo-1594938298603-5e4a68885e59?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop',
  ],
  sherwani: [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop&q=80',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=600&h=800&fit=crop',
  ],
  tuxedo: [
    'https://images.unsplash.com/photo-1593032465175-481ac7f401a0?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop',
  ],
  suit: [
    'https://images.unsplash.com/photo-1593032465175-481ac7f401a0?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&h=800&fit=crop',
  ],
  gown: [
    'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1529635696949-e0ead6e18d8d?w=600&h=800&fit=crop',
  ],
  dress: [
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1529635696949-e0ead6e18d8d?w=600&h=800&fit=crop',
  ],
  jeans: [
    'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1555689502-c4b22d76c56f?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1604176354204-9268737828e4?w=600&h=800&fit=crop',
  ],
  trousers: [
    'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&h=800&fit=crop',
  ],
  shorts: [
    'https://images.unsplash.com/photo-1565084888279-aca607ecce0c?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1562183241-840b8af0721e?w=600&h=800&fit=crop',
  ],
  skirt: [
    'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1619603364919-13f9c09c4255?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop',
  ],
  jacket: [
    'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=600&h=800&fit=crop',
  ],
  sweater: [
    'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1522199755839-a2bacb67c546?w=600&h=800&fit=crop',
  ],
  shirt: [
    'https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1602810319250-a663f0af2f75?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=800&fit=crop',
  ],
  tshirt: [
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=600&h=800&fit=crop',
  ],
  top: [
    'https://images.unsplash.com/photo-1529635696949-e0ead6e18d8d?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop',
  ],
  activewear: [
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1583744946564-b52ac1c389c8?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=600&h=800&fit=crop',
  ],
  shoes: [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&h=800&fit=crop',
  ],
  bag: [
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1491637639811-60e2756cc1c7?w=600&h=800&fit=crop',
  ],
  accessory: [
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1491637639811-60e2756cc1c7?w=600&h=800&fit=crop',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=800&fit=crop',
  ],
};

/**
 * Returns a clothing-specific stock image URL for the given type.
 * @param type - ClothingType from the listing
 * @param index - image index (0-based); cycles through the pool
 */
export function getClothingImageUrl(type: ClothingType, index = 0): string {
  const pool = CLOTHING_PHOTOS[type];
  return pool[index % pool.length]!;
}

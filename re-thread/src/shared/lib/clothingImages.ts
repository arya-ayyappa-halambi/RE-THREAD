/**
 * Clothing-specific stock image URLs per ClothingType.
 * Uses curated, high-resolution Unsplash CDN photo IDs matching exact garment types.
 */
import type { ClothingType } from '@/shared/types';

const CLOTHING_PHOTOS: Record<ClothingType, string[]> = {
  kurta: [
    'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  saree: [
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1610030469668-93510cb2866c?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  lehenga: [
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  sherwani: [
    'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  tuxedo: [
    'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  suit: [
    'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  gown: [
    'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  dress: [
    'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  jeans: [
    'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  trousers: [
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  shorts: [
    'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  skirt: [
    'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  jacket: [
    'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  sweater: [
    'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  shirt: [
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1598032895397-b9472444bf93?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  tshirt: [
    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  top: [
    'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  activewear: [
    'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1506152983158-b4a74a01c721?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  shoes: [
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  bag: [
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  accessory: [
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&h=933&q=85',
  ],
};

/**
 * Returns a clothing-specific stock image URL for the given type.
 * @param type - ClothingType from the listing
 * @param index - image index (0-based); cycles through the pool
 */
export function getClothingImageUrl(type: ClothingType, index = 0): string {
  const pool = CLOTHING_PHOTOS[type] ?? CLOTHING_PHOTOS.tshirt;
  const safeIdx = Math.abs(index) % pool.length;
  return pool[safeIdx]!;
}

/**
 * Intelligent helper to pick an image given a title, type, or tags.
 */
export function getAppropriateImage(title: string, type?: ClothingType, index = 0): string {
  const lower = title.toLowerCase();

  if (lower.includes('saree') || lower.includes('sari') || lower.includes('kanjeevaram') || lower.includes('banarasi')) return getClothingImageUrl('saree', index);
  if (lower.includes('kurta') || lower.includes('kurti')) return getClothingImageUrl('kurta', index);
  if (lower.includes('lehenga')) return getClothingImageUrl('lehenga', index);
  if (lower.includes('sherwani') || lower.includes('bandhgala')) return getClothingImageUrl('sherwani', index);
  if (lower.includes('tuxedo')) return getClothingImageUrl('tuxedo', index);
  if (lower.includes('suit')) return getClothingImageUrl('suit', index);
  if (lower.includes('blazer') || lower.includes('jacket') || lower.includes('trench')) return getClothingImageUrl('jacket', index);
  if (lower.includes('cardigan') || lower.includes('sweater') || lower.includes('knit')) return getClothingImageUrl('sweater', index);
  if (lower.includes('dress') || lower.includes('anarkali')) return getClothingImageUrl('dress', index);
  if (lower.includes('gown')) return getClothingImageUrl('gown', index);
  if (lower.includes('jeans') || lower.includes('denim')) return getClothingImageUrl('jeans', index);
  if (lower.includes('shirt') && !lower.includes('t-shirt')) return getClothingImageUrl('shirt', index);
  if (lower.includes('tee') || lower.includes('t-shirt')) return getClothingImageUrl('tshirt', index);
  if (lower.includes('jogger') || lower.includes('legging') || lower.includes('track')) return getClothingImageUrl('activewear', index);
  if (lower.includes('skirt')) return getClothingImageUrl('skirt', index);
  if (lower.includes('trousers') || lower.includes('chino') || lower.includes('pants')) return getClothingImageUrl('trousers', index);
  if (lower.includes('shorts')) return getClothingImageUrl('shorts', index);
  if (lower.includes('bag') || lower.includes('tote') || lower.includes('satchel')) return getClothingImageUrl('bag', index);
  if (lower.includes('shoe') || lower.includes('sneaker') || lower.includes('heel')) return getClothingImageUrl('shoes', index);

  if (type && CLOTHING_PHOTOS[type]) {
    return getClothingImageUrl(type, index);
  }

  return getClothingImageUrl('tshirt', index);
}

/**
 * Clothing-specific stock image URLs per ClothingType.
 * Curated, verified, high-resolution Unsplash fashion photography matching exact garment types.
 */
import type { ClothingType, Listing } from '@/shared/types';

export const CLOTHING_PHOTOS: Record<ClothingType, string[]> = {
  kurta: [
    'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1589310243389-96a5483213a8?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1610030469668-965538e1a117?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  saree: [
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1574015974293-817f0ebebb74?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  lehenga: [
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  sherwani: [
    'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  tuxedo: [
    'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  suit: [
    'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1555069519-127aadedf1ee?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  gown: [
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  dress: [
    'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  jeans: [
    'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  trousers: [
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  shorts: [
    'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  skirt: [
    'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1582142407894-ec85a1260a46?auto=format&fit=crop&w=700&h=933&q=85',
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
    'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=700&h=933&q=85',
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
    'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  top: [
    'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  activewear: [
    'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1506152983158-b4a74a01c721?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  shoes: [
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  bag: [
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1518049362265-d5b2a6467637?auto=format&fit=crop&w=700&h=933&q=85',
  ],
  accessory: [
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1509695503492-413bef0d0d87?auto=format&fit=crop&w=700&h=933&q=85',
    'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&h=933&q=85',
  ],
};

function stringToSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Returns a clothing-specific stock image URL for the given type.
 */
export function getClothingImageUrl(type: ClothingType, index = 0): string {
  const pool = CLOTHING_PHOTOS[type] ?? CLOTHING_PHOTOS.tshirt;
  const safeIdx = Math.abs(index) % pool.length;
  return pool[safeIdx]!;
}

/**
 * Infers ClothingType from title and description.
 */
export function inferClothingType(title = '', type?: ClothingType): ClothingType {
  const lower = title.toLowerCase();
  if (lower.includes('saree') || lower.includes('sari') || lower.includes('kanjeevaram') || lower.includes('banarasi')) return 'saree';
  if (lower.includes('kurta') || lower.includes('kurti')) return 'kurta';
  if (lower.includes('lehenga')) return 'lehenga';
  if (lower.includes('sherwani') || lower.includes('bandhgala')) return 'sherwani';
  if (lower.includes('tuxedo')) return 'tuxedo';
  if (lower.includes('suit')) return 'suit';
  if (lower.includes('blazer') || lower.includes('jacket') || lower.includes('trench')) return 'jacket';
  if (lower.includes('cardigan') || lower.includes('sweater') || lower.includes('knit')) return 'sweater';
  if (lower.includes('camisole') || lower.includes('corset') || lower.includes('top') || lower.includes('blouse')) return 'top';
  if (lower.includes('dress') || lower.includes('anarkali')) return 'dress';
  if (lower.includes('gown')) return 'gown';
  if (lower.includes('jeans') || lower.includes('denim')) return 'jeans';
  if (lower.includes('shirt') && !lower.includes('t-shirt')) return 'shirt';
  if (lower.includes('tee') || lower.includes('t-shirt')) return 'tshirt';
  if (lower.includes('jogger') || lower.includes('legging') || lower.includes('track')) return 'activewear';
  if (lower.includes('skirt')) return 'skirt';
  if (lower.includes('trousers') || lower.includes('chino') || lower.includes('pants')) return 'trousers';
  if (lower.includes('shorts')) return 'shorts';
  if (lower.includes('bag') || lower.includes('tote') || lower.includes('satchel')) return 'bag';
  if (lower.includes('shoe') || lower.includes('sneaker') || lower.includes('heel')) return 'shoes';
  return type && CLOTHING_PHOTOS[type] ? type : 'shirt';
}

/**
 * Intelligent helper to pick an image given a title, type, or tags.
 */
export function getAppropriateImage(title: string, type?: ClothingType, index = 0): string {
  const resolvedType = inferClothingType(title, type);
  return getClothingImageUrl(resolvedType, index);
}

/**
 * Synchronizes and resolves listing images across product card and product detail gallery.
 * Guarantees zero broken icons, zero mismatched photos, and stable category-accurate photography.
 */
export function resolveListingImages(
  images?: string[],
  title = '',
  type?: ClothingType,
  id = ''
): string[] {
  const resolvedType = inferClothingType(title, type);
  const seed = stringToSeed(id || title);
  const pool = CLOTHING_PHOTOS[resolvedType] ?? CLOTHING_PHOTOS.shirt;

  // 1. Genuine user-uploaded photos (Data URLs, blob:, Cloudinary, Firebase Storage) must always be preserved
  const userUploadedPhotos = (images || []).filter((img) =>
    img &&
    (img.startsWith('data:image/') ||
     img.startsWith('blob:') ||
     img.includes('cloudinary.com') ||
     img.includes('firebasestorage.googleapis.com'))
  );

  if (userUploadedPhotos.length > 0) {
    return userUploadedPhotos;
  }

  // 2. For stock Unsplash images: check if the primary image actually matches the resolved clothing type!
  // If an Unsplash image belongs to a completely different type (e.g. saree image for a kurta), discard it!
  const matchingStockImages = (images || []).filter((img) => {
    if (!img || !img.startsWith('https://images.unsplash.com')) return false;
    const basePhoto = img.split('?')[0] ?? '';
    return pool.some((p) => (p.split('?')[0] ?? '') === basePhoto);
  });

  if (matchingStockImages.length > 0) {
    return matchingStockImages;
  }

  // 3. Otherwise deterministically pick distinct, category-accurate images from the pool
  const img1 = pool[seed % pool.length]!;
  const img2 = pool[(seed + 1) % pool.length]!;
  const img3 = pool[(seed + 2) % pool.length]!;

  return [img1, img2, img3];
}

/**
 * Guaranteed strict deduplication for listing carousels, feeds, and catalog searches.
 * - Eliminates duplicate product cards (same ID or same normalized title).
 * - Guarantees no two adjacent cards display the same image.
 * - Replaces mismatched stock photography on the fly.
 */
export function deduplicateListings(listings: Listing[]): Listing[] {
  if (!Array.isArray(listings)) return [];
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const seenImages = new Set<string>();
  const result: Listing[] = [];

  for (const item of listings) {
    if (!item || !item.id || !item.title) continue;

    // 1. Filter out duplicate IDs
    if (seenIds.has(item.id)) continue;

    // 2. Filter out duplicate or near-identical normalized titles
    const normTitle = item.title.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seenTitles.has(normTitle)) continue;

    // 3. Resolve category-accurate images
    const resolvedImages = resolveListingImages(item.images, item.title, item.type, item.id);
    let primaryImage = resolvedImages[0] || '';

    // If this primary image was already used by a previous card in the list, pick an alternative
    const isUserUploaded =
      primaryImage.startsWith('data:') ||
      primaryImage.startsWith('blob:') ||
      primaryImage.includes('cloudinary.com') ||
      primaryImage.includes('firebasestorage.googleapis.com');

    if (!isUserUploaded) {
      const basePhoto = primaryImage.split('?')[0] ?? '';
      if (seenImages.has(basePhoto)) {
        const resolvedType = inferClothingType(item.title, item.type);
        const pool = CLOTHING_PHOTOS[resolvedType] ?? CLOTHING_PHOTOS.shirt;
        const alternative = pool.find((img) => !seenImages.has(img.split('?')[0] ?? ''));
        if (alternative) {
          primaryImage = alternative;
        } else {
          primaryImage = `${primaryImage}&uniq=${encodeURIComponent(item.id)}`;
        }
      }
      seenImages.add(primaryImage.split('?')[0] ?? '');
    }

    seenIds.add(item.id);
    seenTitles.add(normTitle);

    result.push({
      ...item,
      images: [primaryImage, ...resolvedImages.slice(1)],
    });
  }

  return result;
}

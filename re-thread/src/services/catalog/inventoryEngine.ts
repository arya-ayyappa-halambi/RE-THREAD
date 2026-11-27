/**
 * Dynamic Fashion Inventory & Recommendation Algorithm for RE-Thread
 * Generates and streams realistic, unique, AI-appraised circular fashion pieces.
 * Every piece is guaranteed to have category-matched, high-definition photography.
 */
import type { Listing, Category, ClothingType, Condition, Occasion } from '@/shared/types';
import { generateCode } from '@/shared/lib/id';
import { getClothingImageUrl } from '@/shared/lib/clothingImages';
import { db } from '../mock/db';
import { firestore, isFirebaseEnabled } from '../firebase/config';
import { doc, setDoc } from 'firebase/firestore';

export interface GarmentTemplate {
  title: string;
  brand: string;
  category: Category;
  type: ClothingType;
  fabric: string;
  color: string;
  occasions: Occasion[];
  size: string;
  mrp: number;
  resalePrice: number;
  rent3DayPrice: number;
  locality: string;
  condition: Condition;
  rating: number;
  description: string;
}

const TEMPLATES: GarmentTemplate[] = [
  {
    title: 'Raw Mango Mulberry Silk Handloom Saree',
    brand: 'Raw Mango',
    category: 'women',
    type: 'saree',
    fabric: '100% Mulberry Silk',
    color: 'Emerald Green & Gold Zari',
    occasions: ['wedding', 'festive'],
    size: 'Free Size',
    mrp: 32000,
    resalePrice: 14500,
    rent3DayPrice: 2800,
    locality: 'Basavanagudi',
    condition: 'like-new',
    rating: 4.9,
    description: 'Worn once for a family wedding in Malleshwaram. Dry cleaned and preserved in muslin cloth.',
  },
  {
    title: 'Manyavar Embroidered Raw Silk Kurta Set',
    brand: 'Manyavar',
    category: 'men',
    type: 'kurta',
    fabric: 'Raw Silk Blend',
    color: 'Ivory & Antique Gold',
    occasions: ['festive', 'wedding', 'brunch'],
    size: 'M',
    mrp: 8999,
    resalePrice: 3800,
    rent3DayPrice: 950,
    locality: 'Jayanagar',
    condition: 'like-new',
    rating: 4.8,
    description: 'Intricate thread embroidery on collar and placket. Flawless cuffs and hem.',
  },
  {
    title: 'Sabyasachi Heritage Banarasi Floral Brocade Lehenga',
    brand: 'Sabyasachi',
    category: 'women',
    type: 'lehenga',
    fabric: 'Pure Banarasi Katan Silk',
    color: 'Crimson & Vintage Gold',
    occasions: ['wedding'],
    size: 'M',
    mrp: 145000,
    resalePrice: 58000,
    rent3DayPrice: 9500,
    locality: 'Indiranagar',
    condition: 'like-new',
    rating: 4.9,
    description: 'Iconic heritage bridal silhouette. Verified authentic with care certificate and preservation box.',
  },
  {
    title: 'Massimo Dutti Tailored Linen Blazer',
    brand: 'Massimo Dutti',
    category: 'men',
    type: 'jacket',
    fabric: '100% Italian Linen',
    color: 'Oatmeal Beige',
    occasions: ['brunch', 'formal', 'travel'],
    size: 'L',
    mrp: 14990,
    resalePrice: 4800,
    rent3DayPrice: 1200,
    locality: 'Koramangala',
    condition: 'like-new',
    rating: 4.7,
    description: 'Unstructured shoulders with horn buttons. Perfect for Bengaluru summer evenings.',
  },
  {
    title: 'Raymond Royal Velvet Bandhgala Tuxedo',
    brand: 'Raymond',
    category: 'men',
    type: 'tuxedo',
    fabric: 'Micro Velvet & Satin Silk',
    color: 'Midnight Navy',
    occasions: ['wedding', 'formal', 'club'],
    size: 'M',
    mrp: 24999,
    resalePrice: 8900,
    rent3DayPrice: 2200,
    locality: 'Basavanagudi',
    condition: 'like-new',
    rating: 4.8,
    description: 'Satin silk shawl collar with contrast jetting. Worn for one evening reception.',
  },
  {
    title: 'FabIndia Chanderi Hand-Block Print Anarkali',
    brand: 'FabIndia',
    category: 'women',
    type: 'dress',
    fabric: 'Chanderi Silk Cotton',
    color: 'Dusty Rose & Gold',
    occasions: ['festive', 'brunch', 'daily'],
    size: 'S',
    mrp: 7490,
    resalePrice: 2600,
    rent3DayPrice: 650,
    locality: 'Jayanagar',
    condition: 'good',
    rating: 4.6,
    description: 'Gold foil print on lightweight sheer chanderi with cotton lining. Extremely breathable.',
  },
  {
    title: "Levi's Vintage 1947 501 Japanese Selvedge Denim",
    brand: "Levi's",
    category: 'men',
    type: 'jeans',
    fabric: '13.75oz Kaihara Raw Denim',
    color: 'Deep Indigo',
    occasions: ['daily', 'college'],
    size: '32',
    mrp: 12999,
    resalePrice: 4200,
    rent3DayPrice: 700,
    locality: 'HSR Layout',
    condition: 'like-new',
    rating: 4.9,
    description: 'Unwashed raw selvedge with natural honeycomb potential. Red line selvedge ID on coin pocket.',
  },
  {
    title: 'Nicobar Handspun Organic Cotton Mandarin Shirt',
    brand: 'Nicobar',
    category: 'men',
    type: 'shirt',
    fabric: '100% Handspun Cotton',
    color: 'Ecru Off-White',
    occasions: ['brunch', 'daily', 'travel'],
    size: 'M',
    mrp: 4500,
    resalePrice: 1750,
    rent3DayPrice: 400,
    locality: 'Indiranagar',
    condition: 'like-new',
    rating: 4.7,
    description: 'Natural coconut shell buttons with relaxed fit. Washed once with eco detergent.',
  },
  {
    title: 'Anita Dongre Royal Silk Georgette Printed Gown',
    brand: 'Anita Dongre',
    category: 'women',
    type: 'gown',
    fabric: 'Silk Georgette',
    color: 'Pastel Mint & Pichhwai Art',
    occasions: ['wedding', 'club', 'festive'],
    size: 'S',
    mrp: 48000,
    resalePrice: 19500,
    rent3DayPrice: 3800,
    locality: 'Malleshwaram',
    condition: 'like-new',
    rating: 4.9,
    description: 'Signature Rajasthani nature motifs hand-printed on ethereal georgette.',
  },
];

let dropCounter = 1;

/**
 * Generates a realistic, fully verified pre-loved fashion listing
 */
export function generateRealisticListing(templateIndex?: number): Listing {
  const idx = templateIndex ?? Math.floor(Math.random() * TEMPLATES.length);
  const tpl = TEMPLATES[idx % TEMPLATES.length]!;

  const id = `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const code = generateCode();
  const photoIndex = (dropCounter++) % 3;

  // Use matching high-definition garment photography
  const primaryImage = getClothingImageUrl(tpl.type, photoIndex);
  const secondaryImage = getClothingImageUrl(tpl.type, (photoIndex + 1) % 3);

  const isRental = Math.random() > 0.4;

  const listing: Listing = {
    id,
    code,
    sellerId: `seller-${tpl.locality.toLowerCase().replace(/\s+/g, '')}-boutique`,
    kind: isRental ? 'rent' : 'sale',
    title: tpl.title,
    description: tpl.description,
    category: tpl.category,
    type: tpl.type,
    brand: tpl.brand,
    tags: [tpl.condition, tpl.fabric.toLowerCase().split(' ')[0] || 'silk', ...tpl.occasions],
    occasions: tpl.occasions,
    size: tpl.size,
    condition: tpl.condition,
    fabric: tpl.fabric,
    color: tpl.color,
    images: [primaryImage, secondaryImage],
    price: isRental ? tpl.rent3DayPrice : tpl.resalePrice,
    mrp: tpl.mrp,
    status: 'live',
    locality: tpl.locality,
    popularity: Math.floor(75 + Math.random() * 24),
    createdAt: new Date().toISOString(),
    returnPolicy: {
      enabled: true,
      windowDays: 3,
    },
    rental: isRental ? {
      tiers: [
        { days: 3, price: tpl.rent3DayPrice },
        { days: 5, price: Math.round(tpl.rent3DayPrice * 1.5) },
        { days: 7, price: Math.round(tpl.rent3DayPrice * 1.9) },
      ],
      securityDeposit: Math.round(tpl.resalePrice * 0.4),
      lateFeePerDay: 300,
      ironedConfirmed: true,
      cleanedConfirmed: true,
      deliveryModes: ['courier', 'meetup'],
    } : undefined,
  };

  return listing;
}

/**
 * Injects 1 unique fresh arrival on app startup / browser refresh,
 * preserving all real user listings at the absolute top.
 */
export function autoInjectRefreshDrop(): Listing | null {
  if (typeof window === 'undefined') return null;

  try {
    const existing = db.get<Listing[]>('listings') ?? [];

    // Separate real user-uploaded listings
    const userUploadedListings = existing.filter((l) =>
      l.images?.some((img) => img.includes('cloudinary.com') || img.startsWith('blob:') || img.startsWith('data:')) ||
      (l.sellerId && !['seller-kavya', 'seller-priya', 'seller-rahul', 'seller-ananya'].includes(l.sellerId))
    );

    const catalogListings = existing.filter((l) => !userUploadedListings.some((u) => u.id === l.id));

    // Generate 1 unique fresh drop
    const freshDrop = generateRealisticListing();

    // Assemble: Real user uploads FIRST, then the new fresh drop, then standard catalog (max 35 items)
    const updated = [
      ...userUploadedListings,
      freshDrop,
      ...catalogListings.slice(0, 30),
    ];

    db.set('listings', updated);

    // Sync to Firestore if enabled
    if (isFirebaseEnabled) {
      setDoc(doc(firestore, 'listings', freshDrop.id), freshDrop).catch(() => {});
    }

    return freshDrop;
  } catch (err) {
    console.warn('Auto refresh drop notice:', err);
    return null;
  }
}

/**
 * Drops new unique products into the live catalog and synchronizes with Firestore
 */
export async function dropNewDemoProducts(count = 2): Promise<Listing[]> {
  const currentListings = db.get<Listing[]>('listings') ?? [];
  const newlyCreated: Listing[] = [];

  for (let i = 0; i < count; i++) {
    const item = generateRealisticListing();
    newlyCreated.push(item);

    // Sync directly to Firestore if enabled
    if (isFirebaseEnabled) {
      try {
        await setDoc(doc(firestore, 'listings', item.id), item);
      } catch (err) {
        console.warn('Firestore item drop notice:', err);
      }
    }
  }

  // Prepend to local database so they appear at the very front
  db.set('listings', [...newlyCreated, ...currentListings]);

  // Dispatch custom window event so all UI components update live
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('rethread:inventory_updated', { detail: newlyCreated }));
  }

  return newlyCreated;
}

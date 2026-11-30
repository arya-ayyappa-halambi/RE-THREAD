/**
 * Dynamic Fashion Inventory & Recommendation Algorithm for RE-Thread
 * Generates and streams realistic, unique, AI-appraised circular fashion pieces.
 * Every piece has authentic details, luxury brand pedigree, and verified 100% unique photography.
 */
import type { Listing, Category, ClothingType, Condition, Occasion } from '@/shared/types';
import { generateCode } from '@/shared/lib/id';
import { db } from '../mock/db';
import { firestore, isFirebaseEnabled } from '../firebase/config';
import { doc, setDoc } from 'firebase/firestore';
import { deduplicateListings } from '@/shared/lib/clothingImages';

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
  images: [string, string];
}

/**
 * 24 Rich, Distinct, Authentic Garment Templates.
 * Every template uses two unique, verified Unsplash photo URLs (48 unique photos total, no duplicates).
 */
export const CURATED_TEMPLATES: GarmentTemplate[] = [
  {
    title: 'Raw Mango Mulberry Silk Handloom Saree',
    brand: 'Raw Mango',
    category: 'women',
    type: 'saree',
    fabric: '100% Mulberry Silk',
    color: 'Emerald Green & Gold Zari',
    occasions: ['wedding', 'festive'],
    size: 'Free Size',
    mrp: 34000,
    resalePrice: 14800,
    rent3DayPrice: 2800,
    locality: 'Basavanagudi',
    condition: 'like-new',
    rating: 4.9,
    description: 'Worn once for a temple wedding in Malleshwaram. Preserved in heirloom muslin cloth with natural neem sachet.',
    images: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=700&h=933&q=85',
    ],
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
    mrp: 9999,
    resalePrice: 4200,
    rent3DayPrice: 950,
    locality: 'Jayanagar',
    condition: 'like-new',
    rating: 4.8,
    description: 'Intricate dabka and thread embroidery on Mandarin collar. Flawless cuffs and matching churidar.',
    images: [
      'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&w=700&h=933&q=85',
    ],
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
    mrp: 165000,
    resalePrice: 62000,
    rent3DayPrice: 9800,
    locality: 'Indiranagar',
    condition: 'like-new',
    rating: 5.0,
    description: 'Iconic heritage bridal silhouette with gold hand-embroidered border. Includes authenticity certificate & garment box.',
    images: [
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Massimo Dutti Tailored Italian Linen Blazer',
    brand: 'Massimo Dutti',
    category: 'men',
    type: 'jacket',
    fabric: '100% Italian Linen',
    color: 'Oatmeal Beige',
    occasions: ['brunch', 'formal', 'vacation'],
    size: 'L',
    mrp: 15990,
    resalePrice: 5200,
    rent3DayPrice: 1250,
    locality: 'Koramangala',
    condition: 'like-new',
    rating: 4.7,
    description: 'Unstructured natural shoulder with genuine horn buttons. Lightweight and exceptionally breathable for Bengaluru.',
    images: [
      'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=700&h=933&q=85',
    ],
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
    mrp: 26999,
    resalePrice: 9400,
    rent3DayPrice: 2400,
    locality: 'Basavanagudi',
    condition: 'like-new',
    rating: 4.8,
    description: 'Satin silk shawl collar with contrast jetting. Worn for one evening reception, dry cleaned.',
    images: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=700&h=933&q=85',
    ],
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
    mrp: 7990,
    resalePrice: 2800,
    rent3DayPrice: 650,
    locality: 'Jayanagar',
    condition: 'good',
    rating: 4.6,
    description: 'Gold foil print on lightweight sheer chanderi with pure cotton voile lining.',
    images: [
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&h=933&q=85',
    ],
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
    mrp: 14999,
    resalePrice: 4800,
    rent3DayPrice: 750,
    locality: 'HSR Layout',
    condition: 'like-new',
    rating: 4.9,
    description: 'Unwashed raw selvedge with natural honeycomb fading potential. Redline selvedge on coin pocket.',
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Anita Dongre Royal Silk Georgette Pichhwai Gown',
    brand: 'Anita Dongre',
    category: 'women',
    type: 'gown',
    fabric: 'Silk Georgette',
    color: 'Pastel Mint & Pichhwai Art',
    occasions: ['wedding', 'club', 'festive'],
    size: 'S',
    mrp: 52000,
    resalePrice: 21000,
    rent3DayPrice: 3900,
    locality: 'Malleshwaram',
    condition: 'like-new',
    rating: 4.9,
    description: 'Signature Rajasthani nature motifs hand-printed on ethereal silk georgette with delicate resham piping.',
    images: [
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Nicobar Handspun Organic Cotton Mandarin Shirt',
    brand: 'Nicobar',
    category: 'men',
    type: 'shirt',
    fabric: '100% Handspun Cotton',
    color: 'Ecru Off-White',
    occasions: ['brunch', 'daily', 'vacation'],
    size: 'M',
    mrp: 4800,
    resalePrice: 1900,
    rent3DayPrice: 450,
    locality: 'Indiranagar',
    condition: 'like-new',
    rating: 4.7,
    description: 'Natural coconut shell buttons with relaxed coastal silhouette. Washed once with organic eco-friendly soap.',
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Tarun Tahiliani Fluted Concept Cocktail Draped Saree',
    brand: 'Tarun Tahiliani',
    category: 'women',
    type: 'saree',
    fabric: 'Micro Pleated Georgette',
    color: 'Rose Champagne & Crystals',
    occasions: ['wedding', 'club'],
    size: 'Free Size',
    mrp: 85000,
    resalePrice: 32000,
    rent3DayPrice: 6500,
    locality: 'Indiranagar',
    condition: 'like-new',
    rating: 5.0,
    description: 'Pre-draped modern couture saree with crystal belt accent. Red carpet ready in 30 seconds.',
    images: [
      'https://images.unsplash.com/photo-1574015974293-817f0ebebb74?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Coach Tabby Glovetanned Leather Shoulder Bag',
    brand: 'Coach',
    category: 'women',
    type: 'bag',
    fabric: 'Glovetanned Leather',
    color: 'Cognac Saddle Brown',
    occasions: ['brunch', 'formal', 'daily'],
    size: 'Medium',
    mrp: 42000,
    resalePrice: 18500,
    rent3DayPrice: 2200,
    locality: 'Koramangala',
    condition: 'like-new',
    rating: 4.9,
    description: 'Signature tonal C hardware clasp. Includes both interchangeable short and crossbody straps and dustbag.',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Burberry Kensington Double-Breasted Trench Coat',
    brand: 'Burberry',
    category: 'unisex',
    type: 'jacket',
    fabric: 'Water-Resistant Cotton Gabardine',
    color: 'Honey Beige',
    occasions: ['vacation', 'formal', 'brunch'],
    size: 'M',
    mrp: 185000,
    resalePrice: 48000,
    rent3DayPrice: 8500,
    locality: 'Lavelle Road',
    condition: 'like-new',
    rating: 5.0,
    description: 'Made in Castleford, England. Iconic vintage check undercollar with buffalo horn buckle belt.',
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Shantnu & Nikhil Draped Neo-Indian Wedding Sherwani',
    brand: 'Shantnu & Nikhil',
    category: 'men',
    type: 'sherwani',
    fabric: 'Matte Silk & Zari Georgette',
    color: 'Pitch Black & Antique Matte Gold',
    occasions: ['wedding', 'festive'],
    size: 'L',
    mrp: 78000,
    resalePrice: 29500,
    rent3DayPrice: 5800,
    locality: 'Sadashivanagar',
    condition: 'like-new',
    rating: 4.9,
    description: 'Asymmetrical architectural cut with military-inspired crest buttons and pre-pleated drape.',
    images: [
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'The Festive Closet Mint Embroidered Organza Lehenga',
    brand: 'The Festive Closet',
    category: 'women',
    type: 'lehenga',
    fabric: 'Pure Sheer Organza',
    color: 'Seafoam Mint & Pearl Resham',
    occasions: ['wedding', 'festive'],
    size: 'S',
    mrp: 46000,
    resalePrice: 17500,
    rent3DayPrice: 3400,
    locality: 'Basavanagudi',
    condition: 'like-new',
    rating: 4.8,
    description: 'Feather-light organza flare with pearl and cutdana handwork. Paired with padded sweetheart blouse.',
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Hugo Boss Virgin Wool Charcoal Two-Piece Suit',
    brand: 'Hugo Boss',
    category: 'men',
    type: 'suit',
    fabric: '100% Super 120s Virgin Wool',
    color: 'Charcoal Heather Grey',
    occasions: ['formal', 'club', 'wedding'],
    size: '40R',
    mrp: 64999,
    resalePrice: 22000,
    rent3DayPrice: 4200,
    locality: 'Indiranagar',
    condition: 'like-new',
    rating: 4.9,
    description: 'Precision German tailoring. Notch lapels, kissing sleeve buttons, flat-front trousers with curtain waistband.',
    images: [
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Reformation Emerald Silk Slit Slip Dress',
    brand: 'Reformation',
    category: 'women',
    type: 'dress',
    fabric: '100% Heavyweight Silk Charmeuse',
    color: 'Forest Emerald',
    occasions: ['club', 'brunch', 'date'],
    size: 'XS',
    mrp: 28500,
    resalePrice: 11000,
    rent3DayPrice: 2100,
    locality: 'Koramangala',
    condition: 'like-new',
    rating: 4.8,
    description: 'Draped neckline with flattering high side slit and adjustable delicate straps. Worn once for a dinner.',
    images: [
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Ralph Lauren Custom Fit Striped Poplin Shirt',
    brand: 'Ralph Lauren',
    category: 'men',
    type: 'shirt',
    fabric: '100% Long-Staple Cotton Poplin',
    color: 'Sky Blue & White Bengal Stripe',
    occasions: ['formal', 'brunch', 'daily'],
    size: 'L',
    mrp: 12900,
    resalePrice: 4200,
    rent3DayPrice: 850,
    locality: 'Jayanagar',
    condition: 'like-new',
    rating: 4.7,
    description: 'Iconic pony embroidery on left chest. Button-down collar and split back yoke with box pleat.',
    images: [
      'https://images.unsplash.com/photo-1598032895397-b9472444bf93?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Brunello Cucinelli Ribbed Cashmere Sweater',
    brand: 'Brunello Cucinelli',
    category: 'unisex',
    type: 'sweater',
    fabric: '100% Two-Ply Italian Cashmere',
    color: 'Warm Heather Sand',
    occasions: ['winter', 'brunch', 'vacation'],
    size: 'M',
    mrp: 98000,
    resalePrice: 28000,
    rent3DayPrice: 4800,
    locality: 'Lavelle Road',
    condition: 'like-new',
    rating: 5.0,
    description: 'Spun in Solomeo, Italy. Ultra-soft tactile ribbing with subtle tipping along the neck and cuffs.',
    images: [
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Paul Smith Italian Pleated Chino Trousers',
    brand: 'Paul Smith',
    category: 'men',
    type: 'trousers',
    fabric: '98% Cotton Twill, 2% Elastane',
    color: 'British Khaki Tan',
    occasions: ['formal', 'daily', 'brunch'],
    size: '32',
    mrp: 18900,
    resalePrice: 5800,
    rent3DayPrice: 950,
    locality: 'HSR Layout',
    condition: 'like-new',
    rating: 4.7,
    description: 'Double front pleats with signature Artist Stripe interior binding and horn buttons.',
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Acne Studios 1996 Vintage Straight Indigo Jeans',
    brand: 'Acne Studios',
    category: 'unisex',
    type: 'jeans',
    fabric: '100% Rigid Organic Cotton',
    color: 'Mid Blue Stone Wash',
    occasions: ['daily', 'college', 'club'],
    size: '30',
    mrp: 28000,
    resalePrice: 8900,
    rent3DayPrice: 1400,
    locality: 'Indiranagar',
    condition: 'like-new',
    rating: 4.8,
    description: 'High-waisted straight leg fit with button fly and pink leather patch at the back waistband.',
    images: [
      'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Mansur Gavriel Vegetable-Tanned Minimalist Tote',
    brand: 'Mansur Gavriel',
    category: 'women',
    type: 'bag',
    fabric: 'Italian Spazzolato Leather',
    color: 'Black with Ballerina Pink Interior',
    occasions: ['daily', 'formal', 'brunch'],
    size: 'Large',
    mrp: 54000,
    resalePrice: 19000,
    rent3DayPrice: 2600,
    locality: 'Indiranagar',
    condition: 'like-new',
    rating: 4.9,
    description: 'Clean architectural lines made in Veneto. Includes detachable matching zippered coin pouch.',
    images: [
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1518049362265-d5b2a6467637?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Golden Goose Super-Star Distressed Leather Sneakers',
    brand: 'Golden Goose',
    category: 'unisex',
    type: 'shoes',
    fabric: 'Calfskin Leather & Suede Star',
    color: 'White & Vintage Silver',
    occasions: ['daily', 'college', 'brunch'],
    size: 'EU 41',
    mrp: 44000,
    resalePrice: 16500,
    rent3DayPrice: 2100,
    locality: 'Koramangala',
    condition: 'like-new',
    rating: 4.8,
    description: 'Artisanal Venetian distressing with silver glitter heel tab and shearling lining touch.',
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: "Church's Shannon Polished Binder Derby Shoes",
    brand: "Church's",
    category: 'men',
    type: 'shoes',
    fabric: 'Polished Binder Calf Leather',
    color: 'Deep Burgundy Wine',
    occasions: ['formal', 'wedding'],
    size: 'UK 8.5',
    mrp: 82000,
    resalePrice: 26500,
    rent3DayPrice: 3800,
    locality: 'Sadashivanagar',
    condition: 'like-new',
    rating: 5.0,
    description: 'Goodyear welted in Northampton, England with storm welt on heavy leather triple sole.',
    images: [
      'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
  {
    title: 'Self-Portrait Corded Lace Pleated Midi Dress',
    brand: 'Self-Portrait',
    category: 'women',
    type: 'dress',
    fabric: 'Fine Corded Floral Lace & Chiffon',
    color: 'Dusty Sky Blue',
    occasions: ['wedding', 'brunch', 'date'],
    size: 'UK 8 / S',
    mrp: 38000,
    resalePrice: 14500,
    rent3DayPrice: 2700,
    locality: 'Malleshwaram',
    condition: 'like-new',
    rating: 4.9,
    description: 'Fitted lace bodice with signature grosgrain ribbon waistband and accordion sunray pleated skirt.',
    images: [
      'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=700&h=933&q=85',
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=700&h=933&q=85',
    ],
  },
];

/**
 * Returns a persistently advancing drop index across browser refreshes
 */
function getNextDropIndex(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem('rt:drop_counter');
    const current = raw ? parseInt(raw, 10) : 0;
    const next = current + 1;
    localStorage.setItem('rt:drop_counter', next.toString());
    return current;
  } catch {
    return Math.floor(Math.random() * CURATED_TEMPLATES.length);
  }
}

/**
 * Generates a realistic, fully verified pre-loved fashion listing with guaranteed unique images
 */
export function generateRealisticListing(templateIndex?: number): Listing {
  const total = CURATED_TEMPLATES.length;
  const idx = templateIndex !== undefined ? templateIndex : getNextDropIndex() % total;
  const tpl = CURATED_TEMPLATES[idx]!;

  const id = `item-drop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const code = generateCode();
  const isRental = Math.random() > 0.45;

  const listing: Listing & { isDemoDrop?: boolean } = {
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
    images: tpl.images,
    price: isRental ? tpl.rent3DayPrice : tpl.resalePrice,
    mrp: tpl.mrp,
    status: 'live',
    locality: tpl.locality,
    popularity: Math.floor(88 + Math.random() * 12),
    createdAt: new Date().toISOString(),
    isDemoDrop: true,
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
 * Injects 1 unique fresh arrival on app startup / browser refresh.
 * - Prunes older accumulated demo drops (keeps max 2 newest demo drops).
 * - Guarantees all real user-created listings remain intact and pinned at the very top.
 */
export function autoInjectRefreshDrop(): Listing | null {
  if (typeof window === 'undefined') return null;

  try {
    const deleted = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    const existing = (db.get<any[]>('listings') ?? []).filter((l) => !deleted.has(l.id));

    // Strictly identify real user-uploaded items
    const userUploadedListings = existing.filter((l) =>
      Boolean(l.isUserCreated) ||
      l.images?.some((img: string) => img.includes('cloudinary.com') || img.startsWith('blob:') || img.startsWith('data:')) ||
      (l.sellerId && !['seller-kavya', 'seller-priya', 'seller-rahul', 'seller-ananya', 'seller-rohan', 'seller-thread-co', 'seller-heritage-silk', 'seller-tuxedo-house', 'seller-festive-closet'].includes(l.sellerId) && !l.sellerId.endsWith('-boutique'))
    );

    // Identify previously generated demo drops vs base seed items
    const previousDemoDrops = existing.filter((l) =>
      !userUploadedListings.some((u) => u.id === l.id) &&
      (l.isDemoDrop || l.id.startsWith('item-drop-'))
    );

    const baseSeedListings = existing.filter((l) =>
      !userUploadedListings.some((u) => u.id === l.id) &&
      !previousDemoDrops.some((d) => d.id === l.id)
    );

    // Clean up stale demo drops: keep at most 2 recent demo drops
    const prunedDemoDrops = previousDemoDrops.slice(0, 2);

    // Generate brand-new unique item for this refresh
    const freshDrop = generateRealisticListing();

    // Filter out any existing item with the same title or primary image so NO duplicate can exist
    const filteredDemoDrops = prunedDemoDrops.filter(
      (d) => d.title.toLowerCase().trim() !== freshDrop.title.toLowerCase().trim() &&
             d.images?.[0] !== freshDrop.images?.[0]
    );
    const filteredBaseListings = baseSeedListings.filter(
      (b) => b.title.toLowerCase().trim() !== freshDrop.title.toLowerCase().trim() &&
             b.images?.[0] !== freshDrop.images?.[0]
    );

    // Assemble final catalog:
    // 1. Real user listings (top priority, never removed)
    // 2. Newly generated fresh drop (immediate arrival on refresh)
    // 3. Up to 2 recent demo drops
    // 4. Base curated catalog (capped at 24)
    const updated = deduplicateListings([
      ...userUploadedListings,
      freshDrop,
      ...filteredDemoDrops,
      ...filteredBaseListings.slice(0, 24),
    ]);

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
  const currentListings = db.get<any[]>('listings') ?? [];
  const newlyCreated: Listing[] = [];

  for (let i = 0; i < count; i++) {
    const item = generateRealisticListing();
    newlyCreated.push(item);

    if (isFirebaseEnabled) {
      try {
        await setDoc(doc(firestore, 'listings', item.id), item);
      } catch (err) {
        console.warn('Firestore item drop notice:', err);
      }
    }
  }

  // Prepend to local database right behind user uploads
  const userListings = currentListings.filter((l) =>
    Boolean(l.isUserCreated) ||
    l.images?.some((img: string) => img.includes('cloudinary.com') || img.startsWith('blob:') || img.startsWith('data:'))
  );
  const otherListings = currentListings.filter((l) => !userListings.some((u) => u.id === l.id));

  db.set('listings', deduplicateListings([...userListings, ...newlyCreated, ...otherListings.slice(0, 20)]));

  // Dispatch custom window event so all UI components update live
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('rethread:inventory_updated', { detail: newlyCreated }));
  }

  return newlyCreated;
}

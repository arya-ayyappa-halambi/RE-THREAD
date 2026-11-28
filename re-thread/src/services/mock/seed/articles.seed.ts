import { db } from '../db';

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  tag: string;
  readTime: string;
  publishedAt: string;
  image: string;
  author: string;
  body: string;
}

export const INITIAL_ARTICLES: Article[] = [
  // --- COMMUNITY ---
  {
    slug: 'bengaluru-thrift-guide-2026',
    title: 'The Modern Bengaluru Guide to Pre-Loved Fashion',
    excerpt: 'From Indiranagar independent boutiques to curated Koramangala wardrobe drops: where to discover authentic second-hand designer and festive wear.',
    tag: 'Community',
    readTime: '4 min read',
    publishedAt: '2026-02-15',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Kavya Sharma',
    body: 'Bengaluru has become the undisputed epicentre of India’s sustainable fashion renaissance. Across leafy lanes in Indiranagar, Basavanagudi, and Koramangala, conscious consumers are turning away from disposable fast-fashion hauls in favor of curated pre-loved luxury. RE-Thread connects these local closets directly, eliminating long courier transit times and reducing urban logistics emissions.',
  },
  {
    slug: 'sustainable-styling-capsule-wardrobe',
    title: 'Capsule Wardrobe Architecture: 10 Timeless Pieces, 30 Bengaluru Looks',
    excerpt: 'How to curate an intentional circular wardrobe by pairing handloom cotton kurtas with relaxed selvedge denim for Bengaluru’s year-round climate.',
    tag: 'Community',
    readTime: '5 min read',
    publishedAt: '2026-02-12',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Ananya Deshmukh',
    body: 'Sustainable styling does not mean sacrificing aesthetics—it means understanding garment versatility. By investing in ten high-quality foundation pieces (such as a classic ivory poplin shirt, raw selvedge denim, an unstructured Italian linen overshirt, and a handwoven Chanderi kurta), you unlock over thirty distinct styling combinations that transition effortlessly from daytime meetings in CBD to weekend brunches in Indiranagar.',
  },
  {
    slug: 'neighborhood-closet-swaps',
    title: 'From Indiranagar to Jayanagar: Inside the City’s Circular Swap Circles',
    excerpt: 'Community peer-to-peer fashion exchanges and clothing swap pop-ups are revitalizing Bengaluru neighborhoods.',
    tag: 'Community',
    readTime: '4 min read',
    publishedAt: '2026-02-05',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Rohan Gupta',
    body: 'On alternate weekends across Bengaluru, community centers and rooftop cafes host circular fashion swaps. Attendees bring three to five immaculate garments they no longer wear and leave with fresh vintage silhouettes. RE-Thread digitizes this exact neighborhood ethos with local peer handovers and AI-verified quality checks.',
  },

  // --- IMPACT ---
  {
    slug: 'rental-vs-buying-wedding-season',
    title: 'Why Renting Your Wedding Wardrobe Saves 10,000 Litres of Water',
    excerpt: 'The average Indian festive or wedding outfit is worn only 1.4 times. Here is how circular rental systems slash textile waste and water consumption.',
    tag: 'Impact',
    readTime: '5 min read',
    publishedAt: '2026-02-10',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Vikram Mehta',
    body: 'Producing a single embroidered silk bridal lehenga or raw silk sherwani requires thousands of liters of freshwater and significant carbon emissions during spinning, dyeing, and embroidery. When an outfit is rented across multiple celebrations, the ecological cost per wear plummets by more than 85%. Circular rental platforms make high-end couture accessible without ecological guilt.',
  },
  {
    slug: 'carbon-cost-fast-fashion',
    title: 'Extending Garment Lifespans: The 20–30% Carbon & Water Reduction Fact',
    excerpt: 'Peer-reviewed life-cycle assessment studies prove that extending clothing life by just 9 months dramatically curtails resource extraction.',
    tag: 'Impact',
    readTime: '6 min read',
    publishedAt: '2026-02-02',
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Dr. Priya Nair',
    body: 'According to WRAP (Waste and Resources Action Programme), actively wearing a garment for just nine additional months reduces its carbon, water, and waste footprint by 20 to 30 percent. Every time you purchase a verified pre-loved shirt or rent an occasion suit on RE-Thread, you prevent virgin cotton farming, chemical pesticides, and synthetic microfibers from entering water tables.',
  },
  {
    slug: 'zero-waste-wardrobe-circularity',
    title: 'Landfill Diversion: Quantifying Textile Circularity Across Urban India',
    excerpt: 'Over 1 million tonnes of wearable textiles end up in Indian landfills annually. Circular marketplaces are building the diversion infrastructure.',
    tag: 'Impact',
    readTime: '4 min read',
    publishedAt: '2026-01-22',
    image: 'https://images.unsplash.com/photo-1532453288672-3a27e9be9efd?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'RE-Thread Impact Team',
    body: 'The traditional linear fashion paradigm—take, make, wear, discard—is economically and ecologically broken. Circular fashion introduces restorative cycles: resale, repair, rental, and fiber recycling. At RE-Thread, we track real metrics: every listing published diverts an average of 1.2kg of textile waste from municipal landfills.',
  },

  // --- SELLER GUIDE ---
  {
    slug: 'how-to-photograph-clothes-for-ai-verification',
    title: '5 Tips to Pass the RE-thread AI Quality Check on Your First Try',
    excerpt: 'Natural light, flat lays, tag photos, and plain backgrounds: the proven formula for instant AI verification and fast sales.',
    tag: 'Seller Guide',
    readTime: '3 min read',
    publishedAt: '2026-01-28',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'RE-thread Curators',
    body: 'Our automated visual AI analyzes sharpness, contrast, lighting, and garment borders in real time. To pass with top scores (>90%), photograph garments in indirect morning sunlight against a clean neutral wall. Capture the front torso, back panel, brand care tag, and any minor flaws openly. Disclosing minor spots upfront actually builds buyer confidence and prevents return disputes.',
  },
  {
    slug: 'fair-resale-pricing-psychology',
    title: 'How to Price Pre-Loved Garments for Rapid Sales & High Buyer Trust',
    excerpt: 'Setting competitive resale prices: balancing brand prestige, fabric composition, and condition grading for 3x faster sell-through.',
    tag: 'Seller Guide',
    readTime: '5 min read',
    publishedAt: '2026-01-18',
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Sathya H.M.',
    body: 'Pricing pre-loved fashion is an art backed by data. Items in pristine "Like New" condition typically sell fastest when priced at 45%–60% of original retail MRP. For vintage and rare designer pieces, provenance and fabric authenticity command premium valuations. Opting into our 3-Day Return Guarantee also qualifies your listing for a discounted 8% platform fee.',
  },
  {
    slug: 'accurate-garment-measuring-guide',
    title: 'The Zero-Return Garment Measuring Handbook',
    excerpt: 'How to take precise chest, shoulder, waist, and length measurements with a standard tailor’s tape to eliminate fit returns.',
    tag: 'Seller Guide',
    readTime: '4 min read',
    publishedAt: '2026-01-10',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Aaditya Sen',
    body: 'Size labels vary wildly across brands—a Zara Medium differs significantly from a FabIndia Medium. Listing flat pit-to-pit chest measurements, shoulder seams, waist width, and total vertical length gives buyers complete confidence and drives returns down to near zero.',
  },

  // --- CARE ---
  {
    slug: 'vintage-denim-care-secrets',
    title: 'How to Care for Raw and Selvedge Denim without Ruining the Wash',
    excerpt: 'Preserve deep indigo fades, structural stiffness, and natural whiskering with gentle steam sanitization and cold washes.',
    tag: 'Care',
    readTime: '4 min read',
    publishedAt: '2026-01-14',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Rohan Gupta',
    body: 'Quality raw denim gets better with time—provided you avoid harsh industrial detergents and hot dryer cycles. Spot clean minor smudges with cold water and mild soap, hang garments inside-out in fresh air, and use handheld steam sanitization to keep denim crisp and odor-free between wears.',
  },
  {
    slug: 'heirloom-silk-zari-preservation',
    title: 'Heirloom Silk & Metallic Zari Preservation Masterclass',
    excerpt: 'How to protect Kanjeevarams, Banarasis, and Chanderi sarees from moisture, oxidation, and creasing for generations.',
    tag: 'Care',
    readTime: '5 min read',
    publishedAt: '2026-01-08',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Meenakshi Sundaram',
    body: 'Genuine metallic gold and silver zari threads tarnish when exposed to trapped humidity and plastic storage bags. Always wrap pure handloom silks in breathable unbleached muslin cloth with dried neem leaves. Refold silks along different pleat lines every four months to prevent permanent fiber fracturing along stress points.',
  },
  {
    slug: 'gentle-organic-stain-removal',
    title: 'The Circular Care Guide: Safe Organic Stain Removal for Delicates',
    excerpt: 'Natural remedies for oil, coffee, tea, and makeup stains that protect fabric dyes and delicate weave fibers.',
    tag: 'Care',
    readTime: '4 min read',
    publishedAt: '2025-12-28',
    image: 'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=800&h=600&q=85',
    author: 'Kavya Sharma',
    body: 'Never rub a localized stain vigorously—blotting with a damp microfiber cloth prevents pigment from setting deeper into fibers. For oily food smudges on cottons, dusting with talcum powder or cornstarch absorbs surface oils within twenty minutes before a gentle cold rinse.',
  },
];

export function seedArticles(): void {
  const existing = db.get<Article[]>('articles');
  if (existing && existing.length >= INITIAL_ARTICLES.length) return;
  db.set<Article[]>('articles', INITIAL_ARTICLES);
}

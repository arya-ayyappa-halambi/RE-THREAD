import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { catalog } from '@/services';
import type { Listing, ClothingType } from '@/shared/types';
import { EmptyState, Skeleton } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { getImageUrl } from '@/shared/lib/image';
import { ALL_OCCASIONS } from '@/config/constants';
import { CalendarDays, Sparkles } from 'lucide-react';

const RENT_CATEGORIES = [
  { label: 'Tuxedos & Suits', type: 'tuxedo' },
  { label: 'Sherwanis', type: 'sherwani' },
  { label: 'Lehengas', type: 'lehenga' },
  { label: 'Sarees', type: 'saree' },
  { label: 'Gowns', type: 'gown' },
  { label: 'Traditional', type: 'suit' },
];

const RentCard: React.FC<{ listing: Listing }> = ({ listing }) => {
  const href = ROUTES.RENT_DETAIL.replace(':id', listing.id);
  const minTier = listing.rental?.tiers[0];
  return (
    <div data-testid={`rent-card-${listing.id}`} className="group border border-line bg-paper">
      <Link to={href} className="block aspect-[3/4] overflow-hidden bg-mist relative">
        <img
          src={listing.images[0] ?? getImageUrl(listing.id, 400, 533)}
          alt={listing.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute bottom-2 left-2">
          <span className="px-2 py-0.5 bg-paper/90 text-ink text-[10px] font-mono uppercase tracking-wider border border-line">
            Ironed & Cleaned
          </span>
        </div>
      </Link>
      <div className="p-3 space-y-1.5">
        <p className="text-[11px] font-mono uppercase tracking-widest text-muted">{listing.brand}</p>
        <Link to={href} className="text-xs font-medium text-ink line-clamp-1 hover:underline">
          {listing.title}
        </Link>
        <div className="flex items-center justify-between pt-1">
          <div>
            {minTier && (
              <span className="text-xs font-mono font-medium text-ink">
                {formatINR(minTier.price)} / {minTier.days} days
              </span>
            )}
          </div>
          <span className="text-[11px] text-muted">Size {listing.size}</span>
        </div>
        <Link
          to={href}
          data-testid={`rent-book-btn-${listing.id}`}
          className="block w-full text-center border border-ink text-ink text-xs py-1.5 uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors"
        >
          Book Now
        </Link>
      </div>
    </div>
  );
};

export const RentPage: React.FC = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeOccasion, setActiveOccasion] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    catalog.search({ kind: 'rent', pageSize: 24, type: activeCategory ? [activeCategory as ClothingType] : undefined })
      .then((r) => { if (active) setListings(r.items); })
      .catch(() => { if (active) setListings([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [activeCategory]);

  return (
    <div data-testid="rent-page">
      {/* Hero */}
      <div className="bg-ink text-paper py-12 px-4 sm:px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <span className="text-[11px] font-mono uppercase tracking-widest text-paper/60">
            RE-thread Rentals
          </span>
          <h1 className="text-3xl sm:text-4xl font-light uppercase tracking-wide mt-2 flex items-center justify-center gap-3">
            <CalendarDays className="w-7 h-7 stroke-[1.25]" />
            Dress for Every Occasion
          </h1>
          <p className="text-sm text-paper/70 mt-3 leading-relaxed max-w-lg mx-auto">
            Rent verified, ironed & cleaned premium garments across Bengaluru. Secure deposit. No hidden fees.
          </p>
        </div>
      </div>

      {/* Occasion chips */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setActiveOccasion(null)}
            data-testid="rent-occasion-all"
            className={`px-3 py-1.5 text-xs border shrink-0 uppercase tracking-wider transition-colors ${!activeOccasion ? 'border-ink bg-ink text-paper' : 'border-line text-muted hover:border-ink hover:text-ink'}`}
          >
            All
          </button>
          {ALL_OCCASIONS.slice(0, 10).map((occ) => (
            <button
              key={occ}
              type="button"
              data-testid={`rent-occasion-${occ}`}
              onClick={() => setActiveOccasion(occ === activeOccasion ? null : occ)}
              className={`px-3 py-1.5 text-xs border shrink-0 uppercase tracking-wider transition-colors ${activeOccasion === occ ? 'border-ink bg-ink text-paper' : 'border-line text-muted hover:border-ink hover:text-ink'}`}
            >
              {occ.replace(/-/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Category tiles */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-8">
          {RENT_CATEGORIES.map((cat) => (
            <button
              key={cat.type}
              type="button"
              data-testid={`rent-cat-${cat.type}`}
              onClick={() => setActiveCategory(activeCategory === cat.type ? null : cat.type)}
              className={`flex flex-col items-center gap-2 p-3 border text-center transition-colors ${activeCategory === cat.type ? 'border-ink bg-mist' : 'border-line hover:border-ink'}`}
            >
              <Sparkles className="w-5 h-5 text-muted" />
              <span className="text-[11px] uppercase tracking-wider text-ink">{cat.label}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <Skeleton key={n} className="aspect-[3/4] w-full" />)}
          </div>
        ) : listings.length === 0 ? (
          <EmptyState
            title="No rental listings found"
            description="Check back for seasonal drops or browse the full catalog."
            actionLabel="Browse All"
            onAction={() => navigate(ROUTES.BROWSE)}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 pb-10">
            {listings.map((l) => <RentCard key={l.id} listing={l} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default RentPage;

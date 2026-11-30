import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { seller as sellerService, db } from '@/services';
import type { SellerProfile, Listing, Review } from '@/shared/types';
import { Skeleton } from '@/shared/ui';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { getSellerVerification } from '@/shared/lib/verification';
import { MapPin, Star, ShieldCheck, ShoppingBag, Store, Calendar, ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/config/routes';

export const PublicSellerPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [seller, setSeller] = useState<SellerProfile | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<'listings' | 'rentals' | 'reviews' | 'about'>('listings');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let active = true;
    sellerService.getProfile(id)
      .then((data) => {
        if (!active) return;
        setSeller(data);
        const deletedSet = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
        const allListings = db.get<Listing[]>('listings') ?? [];
        setListings(
          allListings.filter(
            (l) =>
              (l.sellerId === data.id || l.sellerId === data.userId) &&
              l.status === 'live' &&
              !deletedSet.has(l.id)
          )
        );
        const allReviews = db.get<Review[]>('reviews') ?? [];
        setReviews(allReviews.filter((r) => r.sellerId === data.id || r.sellerId === data.userId));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-light text-ink uppercase">Seller Not Found</h1>
        <Link to={ROUTES.BROWSE} className="text-xs uppercase tracking-wider underline text-ink">Back to Marketplace</Link>
      </div>
    );
  }

  const ver = getSellerVerification(seller);
  const saleListings = listings.filter((l) => l.kind === 'sale');
  const rentListings = listings.filter((l) => l.kind === 'rent');

  return (
    <div data-testid="public-seller-page" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <Link to={ROUTES.BROWSE} className="flex items-center gap-1.5 text-xs text-muted hover:text-ink uppercase tracking-wider font-mono">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
      </Link>

      {/* Seller Header Card */}
      <div className="border border-line bg-paper p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-mist border border-line flex items-center justify-center font-mono text-xl text-ink">
              {seller.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-light uppercase tracking-wide text-ink" data-testid="seller-name">{seller.displayName}</h1>
                {ver.isVerified && (
                  <span className="flex items-center gap-1 text-[11px] font-mono text-blue-700 bg-blue-50 px-2 py-0.5 border border-blue-200" title={ver.tooltip} data-testid="verified-badge">
                    <ShieldCheck className="w-3.5 h-3.5" /> {ver.label}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted font-mono flex items-center gap-2">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {seller.locality}, {seller.city}</span>
                <span>·</span>
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Member since {seller.memberSince}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 sm:self-center border-t sm:border-t-0 pt-3 sm:pt-0 border-line">
            <div className="text-center font-mono">
              <p className="text-xl font-medium text-ink flex items-center justify-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> {seller.ratingAvg.toFixed(1)}
              </p>
              <span className="text-[10px] text-muted uppercase">({seller.ratingCount} reviews)</span>
            </div>
            <div className="w-px h-8 bg-line" />
            <div className="text-center font-mono">
              <p className="text-xl font-medium text-ink flex items-center justify-center gap-1">
                <ShoppingBag className="w-4 h-4 text-ink" /> {seller.salesCount}
              </p>
              <span className="text-[10px] text-muted uppercase">Sales Done</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-line pb-2 text-xs">
        {(['listings', 'rentals', 'reviews', 'about'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            data-testid={`tab-${tab}`}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 uppercase tracking-wider font-mono text-[11px] transition-colors ${
              activeTab === tab ? 'bg-ink text-paper font-medium' : 'text-muted hover:text-ink'
            }`}
          >
            {tab} {tab === 'listings' ? `(${saleListings.length})` : tab === 'rentals' ? `(${rentListings.length})` : ''}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === 'listings' && (
        <div>
          {saleListings.length === 0 ? (
            <p className="text-xs text-muted py-8 text-center font-mono">No active sale items from this seller currently.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {saleListings.map((l) => <ProductCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>
      )}

      {activeTab === 'rentals' && (
        <div>
          {rentListings.length === 0 ? (
            <p className="text-xs text-muted py-8 text-center font-mono">No occasion rental garments currently listed.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {rentListings.map((l) => <ProductCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-4 max-w-[800px]">
          {reviews.length === 0 ? (
            <p className="text-xs text-muted py-8 text-center font-mono">No reviews yet for this seller storefront.</p>
          ) : (
            <div className="divide-y divide-line border border-line bg-paper">
              {reviews.map((r) => (
                <div key={r.id} className="p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-medium text-ink flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {r.rating} / 5.0
                    </span>
                    <span className="text-[10px] text-muted font-mono">{r.createdAt.slice(0, 10)}</span>
                  </div>
                  <p className="text-ink font-medium">{r.title}</p>
                  <p className="text-muted leading-relaxed">{r.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'about' && (
        <div className="border border-line bg-paper p-6 space-y-4 max-w-[800px] text-xs">
          <h2 className="font-mono uppercase tracking-wider text-muted font-medium">Store Profile & Bio</h2>
          <p className="text-ink leading-relaxed">{seller.bio ?? 'Curated preloved and sustainable fashion collection.'}</p>
          {seller.store && (
            <div className="pt-4 border-t border-line space-y-2 font-mono">
              <p className="flex items-center gap-1.5 text-ink font-medium"><Store className="w-4 h-4 text-ink" /> Physical Storefront Details</p>
              <p className="text-muted">Address: {seller.store.address}</p>
              <p className="text-muted">GSTIN: {seller.store.gstin.slice(0, 5)}****{seller.store.gstin.slice(-3)} (Verified)</p>
              <p className="text-muted">Trade Licence: {seller.store.licenseNo.slice(0, 4)}**** (Verified)</p>
              <p className="text-muted">Hours: {seller.store.hours}</p>
              <p className="text-muted">Delivery Radius: {seller.store.reachKm} km across Bengaluru</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PublicSellerPage;

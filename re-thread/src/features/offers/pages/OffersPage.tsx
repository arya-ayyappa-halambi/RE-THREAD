import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { offers as offersService } from '@/services';
import type { Offer } from '@/shared/types';
import { Badge, Button, EmptyState, Skeleton } from '@/shared/ui';
import { formatINR, formatDate } from '@/shared/lib/format';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { Tag, Copy, Check, Sparkles } from 'lucide-react';

export const OffersPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const [offerList, setOfferList] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    offersService.list()
      .then((res) => { if (active) setOfferList(res); })
      .catch(() => { if (active) setOfferList([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleCopy = (code?: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    addToast({ type: 'success', message: `Coupon code ${code} copied to clipboard!` });
    setTimeout(() => setCopiedCode(null), 3000);
  };

  return (
    <div data-testid="offers-page" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-line mb-8">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Savings & Combos</span>
        <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-wide text-ink mt-0.5 flex items-center gap-2">
          <Sparkles className="w-6 h-6 stroke-[1.5]" />
          Exclusive Offers
        </h1>
        <p className="text-xs text-muted mt-1 max-w-xl">
          Apply active promo codes and combo discounts during checkout for extra savings on verified pre-owned garments.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => <Skeleton key={n} className="h-44 w-full" />)}
        </div>
      ) : offerList.length === 0 ? (
        <EmptyState
          title="No active offers right now"
          description="Check back soon for seasonal wardrobe drops and seller combo promotions."
          actionLabel="Explore Catalog"
          onAction={() => navigate(ROUTES.BROWSE)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offerList.map((offer) => {
            const isCopied = copiedCode === offer.code;
            return (
              <div
                key={offer.id}
                data-testid={`offer-card-${offer.id}`}
                className="border border-line bg-paper p-5 flex flex-col justify-between hover:border-ink transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge variant={offer.kind === 'combo' ? 'verified' : 'sale'}>
                      {offer.kind === 'combo' ? 'Combo Bundle' : offer.kind === 'percent' ? `${offer.value}% OFF` : `FLAT ₹${offer.value} OFF`}
                    </Badge>
                    <span className="text-[11px] text-muted font-mono">
                      Valid till {formatDate(offer.validTill)}
                    </span>
                  </div>

                  <h3 className="text-sm font-medium text-ink uppercase tracking-wide">{offer.title}</h3>
                  {offer.minOrder && (
                    <p className="text-xs text-muted mt-1">
                      Min order value: <span className="font-mono text-ink">{formatINR(offer.minOrder)}</span>
                    </p>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-line flex items-center justify-between gap-3">
                  {offer.code ? (
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-mist border border-line font-mono text-xs font-medium text-ink uppercase tracking-wider">
                        {offer.code}
                      </span>
                      <button
                        type="button"
                        data-testid={`copy-coupon-${offer.code}`}
                        onClick={() => handleCopy(offer.code)}
                        aria-label={`Copy code ${offer.code}`}
                        className="p-1.5 text-muted hover:text-ink transition-colors"
                      >
                        {isCopied ? <Check className="w-4 h-4 text-ok" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-muted flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" /> Auto-applied at checkout
                    </span>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(ROUTES.BROWSE)}
                    data-testid={`offer-shop-${offer.id}`}
                  >
                    Shop Now
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OffersPage;


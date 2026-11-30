import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { X, Heart, ShoppingBag, User as UserIcon, Calendar, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useWishlistStore } from '@/stores/wishlist.store';
import { useCartStore } from '@/stores/cart.store';
import { ReThreadLogo } from '@/shared/ui';

export interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ open, onClose }) => {
  const { user } = useAuthStore();
  const wishlistCount = useWishlistStore((s) => s.getCount());
  const cartCount = useCartStore((s) => s.getCount());

  // Prevent background scrolling when mobile menu is open on iOS Safari
  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [open]);

  if (!open) return null;

  const categories = [
    { label: 'New Arrivals', href: `${ROUTES.BROWSE}?sort=newest` },
    { label: 'Holiday & Occasions', href: `${ROUTES.BROWSE}?occasion=festive` },
    { label: 'Tops & Shirts', href: `${ROUTES.BROWSE}?category=tops` },
    { label: 'Bottoms & Denim', href: `${ROUTES.BROWSE}?category=bottoms` },
    { label: 'Ethnic & Festive', href: `${ROUTES.BROWSE}?category=ethnic` },
    { label: 'Outerwear', href: `${ROUTES.BROWSE}?category=outerwear` },
    { label: 'Shoes & Bags', href: `${ROUTES.BROWSE}?category=shoes-bags` },
    { label: 'Sale (Up to 70% off)', href: `${ROUTES.BROWSE}?sale=true`, isSale: true },
  ];

  const content = (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="mobile-menu"
      className="fixed inset-0 z-[100] flex flex-col bg-paper w-full h-[100dvh] max-h-[100dvh] overflow-hidden"
    >
      {/* Mobile Menu Header with iPhone safe-area padding */}
      <div className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3 border-b border-line bg-paper shrink-0">
        <Link
          to={ROUTES.HOME}
          onClick={onClose}
          className="inline-flex items-center gap-2 font-light tracking-[0.2em] text-lg uppercase text-ink"
        >
          <ReThreadLogo size={20} className="text-ink shrink-0" />
          <span>RE-THREAD</span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          data-testid="mobile-menu-close"
          className="p-2 -mr-2 text-ink hover:text-muted focus-visible:outline-none transition-colors"
          aria-label="Close menu"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 space-y-8 text-left">
        {/* Main 4 Navigation Sections */}
        <div className="space-y-4">
          <Link
            to={ROUTES.BROWSE}
            onClick={onClose}
            data-testid="mobile-nav-buy"
            className="flex items-center justify-between text-xl font-light tracking-wider text-ink py-1.5 border-b border-line/40"
          >
            <span>BUY</span>
            <ArrowRight className="h-4 w-4 text-muted" />
          </Link>
          <Link
            to={ROUTES.RENT}
            onClick={onClose}
            data-testid="mobile-nav-rent"
            className="flex items-center justify-between text-xl font-light tracking-wider text-ink py-1.5 border-b border-line/40"
          >
            <span>RENT</span>
            <ArrowRight className="h-4 w-4 text-muted" />
          </Link>
          <Link
            to={ROUTES.SELL}
            onClick={onClose}
            data-testid="mobile-nav-sell"
            className="flex items-center justify-between text-xl font-light tracking-wider text-ink py-1.5 border-b border-line/40"
          >
            <span>SELL</span>
            <ArrowRight className="h-4 w-4 text-muted" />
          </Link>
          <Link
            to={ROUTES.STORIES}
            onClick={onClose}
            data-testid="mobile-nav-stories"
            className="flex items-center justify-between text-xl font-light tracking-wider text-ink py-1.5 border-b border-line/40"
          >
            <span>STORIES</span>
            <ArrowRight className="h-4 w-4 text-muted" />
          </Link>
        </div>

        {/* Categories */}
        <div className="pt-2">
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted block mb-3">
            SHOP BY CATEGORY
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                to={cat.href}
                onClick={onClose}
                className={`text-xs py-2 px-1 transition-colors ${
                  cat.isSale ? 'text-sale font-medium' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Links / Account */}
        <div className="pt-4 border-t border-line space-y-3">
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted block mb-2">
            ACCOUNT & ORDERS
          </span>
          <Link
            to={user ? ROUTES.PROFILE : ROUTES.AUTH}
            onClick={onClose}
            className="flex items-center gap-3 text-xs uppercase tracking-wider text-ink py-2"
          >
            <UserIcon className="h-4 w-4 text-muted shrink-0" />
            <span className="truncate">{user ? `Profile (${user.name})` : 'Sign In / Register'}</span>
          </Link>
          <Link
            to={ROUTES.WISHLIST}
            onClick={onClose}
            className="flex items-center justify-between text-xs uppercase tracking-wider text-ink py-2"
          >
            <div className="flex items-center gap-3">
              <Heart className="h-4 w-4 text-muted shrink-0" />
              <span>Wishlist</span>
            </div>
            {wishlistCount > 0 && (
              <span className="text-[10px] font-mono bg-mist px-2 py-0.5">{wishlistCount}</span>
            )}
          </Link>
          <Link
            to={ROUTES.CART}
            onClick={onClose}
            className="flex items-center justify-between text-xs uppercase tracking-wider text-ink py-2"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-4 w-4 text-muted shrink-0" />
              <span>Cart</span>
            </div>
            {cartCount > 0 && (
              <span className="text-[10px] font-mono bg-ink text-paper px-2 py-0.5">{cartCount}</span>
            )}
          </Link>
          <Link
            to={ROUTES.RENTALS}
            onClick={onClose}
            className="flex items-center gap-3 text-xs uppercase tracking-wider text-ink py-2"
          >
            <Calendar className="h-4 w-4 text-muted shrink-0" />
            <span>My Rentals</span>
          </Link>
        </div>
      </div>

      {/* Footer locality strip with safe-area inset */}
      <div className="px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-line bg-mist flex items-center justify-between text-xs text-muted shrink-0">
        <span>Bengaluru, Karnataka</span>
        <span className="font-mono">INR ₹</span>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : null;
};


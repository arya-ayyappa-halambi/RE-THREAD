import { Link, NavLink, Outlet } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { ScrollToTop } from '@/shared/layout';
import { SetPasswordPromptBanner } from '@/features/auth/components/SetPasswordPromptBanner';
import {
  LayoutDashboard,
  Tag,
  ShoppingBag,
  CalendarDays,
  RotateCcw,
  IndianRupee,
  Store,
  PlusCircle,
  ArrowLeft,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: ROUTES.SELLER_DASHBOARD, label: 'Overview', icon: LayoutDashboard, end: true },
  { to: ROUTES.SELLER_LISTINGS, label: 'Listings', icon: Tag },
  { to: ROUTES.SELLER_ORDERS, label: 'Orders', icon: ShoppingBag },
  { to: ROUTES.SELLER_RENTALS, label: 'Rentals', icon: CalendarDays },
  { to: ROUTES.SELLER_RETURNS, label: 'Returns', icon: RotateCcw },
  { to: ROUTES.SELLER_EARNINGS, label: 'Earnings', icon: IndianRupee },
  { to: ROUTES.SELLER_STORE, label: 'Store', icon: Store },
];

export function SellerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink font-sans">
      <ScrollToTop />
      <SetPasswordPromptBanner />
      {/* Top Header */}
      <header className="border-b border-line bg-mist/60 sticky top-0 z-40 backdrop-blur">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to={ROUTES.HOME}
              className="text-xs text-muted hover:text-ink flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to Marketplace</span>
            </Link>
            <span className="h-4 w-px bg-line" />
            <Link to={ROUTES.SELLER_DASHBOARD} className="text-xs font-mono uppercase tracking-widest font-medium text-ink">
              Seller Hub
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.SELL_NEW}
              data-testid="seller-nav-new-listing"
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-ink text-paper text-xs uppercase tracking-wider font-medium hover:bg-ink/90 transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>List Garment</span>
            </Link>
          </div>
        </div>

        {/* Subnav Tabs */}
        <div className="border-t border-line/60 bg-paper">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-2.5 text-xs uppercase tracking-wider transition-colors shrink-0 border-b-2 -mb-px ${
                      isActive
                        ? 'border-ink text-ink font-medium'
                        : 'border-transparent text-muted hover:text-ink hover:border-line'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="content" className="flex-1 p-4 sm:p-6 lg:p-8 scroll-mt-28">
        <Outlet />
      </main>
    </div>
  );
}

import React, { Suspense } from 'react';
import { createBrowserRouter, useRouteError } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { PublicLayout } from './layouts/PublicLayout';
import { SellerLayout } from './layouts/SellerLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { PageSkeleton } from './PageSkeleton';

function RouteErrorBoundary() {
  const error = useRouteError();
  console.error('Route error caught by boundary:', error);

  // If this is a chunk load failure or stale MIME error, auto-reload once to fetch fresh assets
  if (typeof window !== 'undefined' && error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('mime type') || msg.includes('dynamically imported') || msg.includes('failed to fetch')) {
      window.location.reload();
      return null;
    }
  }

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
      <h2 className="text-xl font-light uppercase tracking-wider text-ink">Marketplace Updated</h2>
      <p className="text-xs text-muted max-w-md">
        A new version of RE-Thread was published. Click below to load the latest marketplace view.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-ink text-paper text-xs uppercase tracking-wider font-medium hover:bg-ink-soft transition-colors"
      >
        Refresh Application
      </button>
    </div>
  );
}

const LandingPage = React.lazy(() => import('@/features/catalog/pages/LandingPage'));
const AuthPage = React.lazy(() => import('@/features/auth/pages/AuthPage'));
const KitchenSinkPage = React.lazy(() => import('@/features/catalog/pages/KitchenSinkPage'));
const HomePage = React.lazy(() => import('@/features/catalog/pages/HomePage'));
const BrowsePage = React.lazy(() => import('@/features/catalog/pages/BrowsePage'));
const SearchPage = React.lazy(() => import('@/features/catalog/pages/SearchPage'));
const ProductPage = React.lazy(() => import('@/features/product/pages/ProductPage'));
const WishlistPage = React.lazy(() => import('@/features/wishlist/pages/WishlistPage'));
const CartPage = React.lazy(() => import('@/features/cart/pages/CartPage'));
const OffersPage = React.lazy(() => import('@/features/offers/pages/OffersPage'));
const CheckoutPage = React.lazy(() => import('@/features/checkout/pages/CheckoutPage'));
const OrdersPage = React.lazy(() => import('@/features/orders/pages/OrdersPage'));
const OrderDetailPage = React.lazy(() => import('@/features/orders/pages/OrderDetailPage'));
const RentPage = React.lazy(() => import('@/features/rentals/pages/RentPage'));
const RentDetailPage = React.lazy(() => import('@/features/rentals/pages/RentDetailPage'));
const MyRentalsPage = React.lazy(() => import('@/features/rentals/pages/MyRentalsPage'));
const RentalDetailPage = React.lazy(() => import('@/features/rentals/pages/RentalDetailPage'));
const SellPage = React.lazy(() => import('@/features/selling/pages/SellPage'));
const ListingWizardPage = React.lazy(() => import('@/features/selling/pages/ListingWizardPage'));
const SellerOverviewPage = React.lazy(() => import('@/features/seller/pages/SellerOverviewPage'));
const SellerListingsPage = React.lazy(() => import('@/features/seller/pages/SellerListingsPage'));
const SellerOrdersPage = React.lazy(() => import('@/features/seller/pages/SellerOrdersPage'));
const SellerRentalsPage = React.lazy(() => import('@/features/seller/pages/SellerRentalsPage'));
const SellerReturnsPage = React.lazy(() => import('@/features/seller/pages/SellerReturnsPage'));
const SellerEarningsPage = React.lazy(() => import('@/features/seller/pages/SellerEarningsPage'));
const SellerStorePage = React.lazy(() => import('@/features/seller/pages/SellerStorePage'));
const SupportTicketsPage = React.lazy(() => import('@/features/support/pages/SupportTicketsPage'));
const NewTicketPage = React.lazy(() => import('@/features/support/pages/NewTicketPage'));
const TicketDetailPage = React.lazy(() => import('@/features/support/pages/TicketDetailPage'));
const ProfilePage = React.lazy(() => import('@/features/profile/pages/ProfilePage'));
const PublicSellerPage = React.lazy(() => import('@/features/seller/pages/PublicSellerPage'));
const AdminDashboardPage = React.lazy(() => import('@/features/admin/pages/AdminDashboardPage'));
const AdminUsersPage = React.lazy(() => import('@/features/admin/pages/AdminUsersPage'));
const AdminVerificationPage = React.lazy(() => import('@/features/admin/pages/AdminVerificationPage'));
const AdminListingsPage = React.lazy(() => import('@/features/admin/pages/AdminListingsPage'));
const AdminComplaintsPage = React.lazy(() => import('@/features/admin/pages/AdminComplaintsPage'));
const StoriesPage = React.lazy(() => import('@/features/stories/pages/StoriesPage'));
const StoryDetailPage = React.lazy(() => import('@/features/stories/pages/StoryDetailPage'));
const PrivacyPolicyPage = React.lazy(() => import('@/features/legal/pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsOfServicePage = React.lazy(() => import('@/features/legal/pages/TermsOfServicePage').then((m) => ({ default: m.TermsOfServicePage })));
const VerificationStandardsPage = React.lazy(() => import('@/features/legal/pages/VerificationStandardsPage').then((m) => ({ default: m.VerificationStandardsPage })));
const NotFoundPage = React.lazy(() => import('@/features/common/pages/NotFoundPage'));

const wrap = (Component: React.ComponentType) => (
  <Suspense fallback={<PageSkeleton />}><Component /></Suspense>
);

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    element: <PublicLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: wrap(LandingPage) },
      { path: ROUTES.AUTH, element: wrap(AuthPage) },
      { path: ROUTES.KITCHEN_SINK, element: wrap(KitchenSinkPage) },
      { path: 'home', element: wrap(HomePage) },
      { path: ROUTES.BROWSE, element: wrap(BrowsePage) },
      { path: ROUTES.SEARCH, element: wrap(SearchPage) },
      { path: ROUTES.PRODUCT, element: wrap(ProductPage) },
      { path: ROUTES.WISHLIST, element: wrap(WishlistPage) },
      { path: ROUTES.CART, element: wrap(CartPage) },
      { path: ROUTES.OFFERS, element: wrap(OffersPage) },
      { path: ROUTES.CHECKOUT, element: wrap(CheckoutPage) },
      { path: ROUTES.ORDERS, element: wrap(OrdersPage) },
      { path: ROUTES.ORDER_DETAIL, element: wrap(OrderDetailPage) },
      { path: ROUTES.RENT, element: wrap(RentPage) },
      { path: ROUTES.RENT_DETAIL, element: wrap(RentDetailPage) },
      { path: ROUTES.RENTALS, element: wrap(MyRentalsPage) },
      { path: ROUTES.RENTAL_DETAIL, element: wrap(RentalDetailPage) },
      { path: ROUTES.SELL, element: wrap(SellPage) },
      { path: ROUTES.SELL_NEW, element: wrap(ListingWizardPage) },
      { path: ROUTES.PROFILE, element: wrap(ProfilePage) },
      { path: ROUTES.SELLER_PROFILE, element: wrap(PublicSellerPage) },
      { path: ROUTES.SUPPORT, element: wrap(SupportTicketsPage) },
      { path: ROUTES.SUPPORT_NEW, element: wrap(NewTicketPage) },
      { path: ROUTES.SUPPORT_DETAIL, element: wrap(TicketDetailPage) },
      { path: ROUTES.STORIES, element: wrap(StoriesPage) },
      { path: ROUTES.STORY_DETAIL, element: wrap(StoryDetailPage) },
      { path: ROUTES.PRIVACY, element: wrap(PrivacyPolicyPage) },
      { path: ROUTES.TERMS, element: wrap(TermsOfServicePage) },
      { path: ROUTES.VERIFICATION_STANDARDS, element: wrap(VerificationStandardsPage) },
      { path: '*', element: wrap(NotFoundPage) },
    ],
  },
  {
    path: ROUTES.SELLER_DASHBOARD,
    element: <SellerLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: wrap(SellerOverviewPage) },
      { path: ROUTES.SELLER_LISTINGS, element: wrap(SellerListingsPage) },
      { path: ROUTES.SELLER_ORDERS, element: wrap(SellerOrdersPage) },
      { path: ROUTES.SELLER_RENTALS, element: wrap(SellerRentalsPage) },
      { path: ROUTES.SELLER_RETURNS, element: wrap(SellerReturnsPage) },
      { path: ROUTES.SELLER_EARNINGS, element: wrap(SellerEarningsPage) },
      { path: ROUTES.SELLER_STORE, element: wrap(SellerStorePage) },
    ],
  },
  {
    path: ROUTES.ADMIN_DASHBOARD,
    element: <AdminLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: wrap(AdminDashboardPage) },
      { path: ROUTES.ADMIN_USERS, element: wrap(AdminUsersPage) },
      { path: ROUTES.ADMIN_VERIFICATION, element: wrap(AdminVerificationPage) },
      { path: ROUTES.ADMIN_LISTINGS, element: wrap(AdminListingsPage) },
      { path: ROUTES.ADMIN_COMPLAINTS, element: wrap(AdminComplaintsPage) },
    ],
  },
]);

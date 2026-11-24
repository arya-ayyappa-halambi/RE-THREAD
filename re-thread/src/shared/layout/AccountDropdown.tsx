import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import { ROUTES } from '@/config/routes';
import { Button, Badge } from '@/shared/ui';
import {
  User as UserIcon,
  ChevronDown,
  LogOut,
  Package,
  Calendar,
  Heart,
  Store,
  Shield,
  Settings,
  Sparkles,
} from 'lucide-react';
import type { User } from '@/shared/types';

const DEMO_USERS: User[] = [
  {
    id: 'user-aarav',
    name: 'Aarav Patel',
    email: 'aarav.patel@gmail.com',
    phone: '+91 98450 12345',
    locality: 'Koramangala',
    role: 'user',
    twoFactorEnabled: false,
    address: {
      line1: '#42, 12th Main Road, 4th Block',
      locality: 'Koramangala',
      city: 'Bengaluru',
      pincode: '560034',
      isDefault: true,
    },
    sizing: {
      topSize: 'M',
      bottomSize: '32',
      shoeSize: 'UK 9',
      ethnicSize: '40',
    },
    ecoImpact: {
      co2SavedKg: 48.5,
      waterSavedLiters: 18200,
      garmentsRehomed: 6,
    },
    interests: { occasions: ['brunch', 'resort'], categories: ['men'] },
    createdAt: '2025-06-12T10:00:00.000Z',
  },
  {
    id: 'user-kavya',
    name: 'Kavya Sharma',
    email: 'kavya.sharma@yahoo.com',
    phone: '+91 99800 67890',
    locality: 'HSR Layout',
    role: 'user',
    sellerProfileId: 'seller-kavya',
    twoFactorEnabled: true,
    address: {
      line1: 'Boutique Studio 4B, 27th Main, Sector 1',
      locality: 'HSR Layout',
      city: 'Bengaluru',
      pincode: '560102',
      isDefault: true,
    },
    bankDetails: {
      accountName: 'Kavya Sharma Designs',
      bankName: 'HDFC Bank Ltd, HSR Layout',
      accountNumberMasked: '•••• •••• 4892',
      ifsc: 'HDFC0001042',
    },
    interests: { occasions: ['festive', 'brunch'], categories: ['women'] },
    createdAt: '2024-11-01T09:00:00.000Z',
  },
  {
    id: 'user-admin',
    name: 'RE-thread Admin',
    email: 'admin@re-thread.in',
    phone: '+91 80 4123 9000',
    locality: 'Bengaluru',
    role: 'admin',
    twoFactorEnabled: true,
    address: {
      line1: 'RE-Thread Operations HQ, Embassy Tech Village',
      locality: 'Outer Ring Road',
      city: 'Bengaluru',
      pincode: '560103',
      isDefault: true,
    },
    adminStaffInfo: {
      employeeId: 'RT-ADMIN-001',
      clearanceLevel: 'Tier 4 - Superadmin',
      department: 'Platform Governance & Catalog QC',
    },
    interests: { occasions: [], categories: [] },
    createdAt: '2024-01-01T00:00:00.000Z',
  },
];

export const AccountDropdown: React.FC = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = () => {
    setUser(null);
    setIsOpen(false);
    navigate(ROUTES.HOME);
  };

  const handleSwitchDemo = (demo: User) => {
    setUser(demo);
    setIsOpen(false);
    if (demo.role === 'admin') {
      navigate(ROUTES.ADMIN);
    } else if (demo.sellerProfileId) {
      navigate(ROUTES.SELLER_DASHBOARD);
    } else {
      navigate(ROUTES.USER_HOME);
    }
  };

  const firstName = user?.name ? user.name.split(' ')[0] : null;

  return (
    <div ref={containerRef} className="relative inline-block text-left" data-testid="header-account-dropdown">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        data-testid="header-account-btn"
        className="flex items-center gap-2 p-1.5 text-ink hover:text-muted transition-colors focus-visible:outline-none"
        aria-label="My Account and Navigation"
        aria-expanded={isOpen}
      >
        <UserIcon className="h-4 w-4 stroke-[1.75]" />
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-[10px] text-muted font-mono leading-none">
            {user ? `Hello, ${firstName}` : 'Hello, Sign In'}
          </span>
          <span className="text-[11px] text-ink font-medium tracking-tight flex items-center gap-0.5 mt-0.5">
            Account <ChevronDown className="w-3 h-3 text-muted" />
          </span>
        </div>
      </button>

      {/* Flyout Panel */}
      {isOpen && (
        <div
          data-testid="account-flyout"
          className="absolute right-0 top-full mt-2 w-72 bg-paper border border-line shadow-xl z-50 p-4 text-xs space-y-3 animate-in fade-in slide-in-from-top-1 duration-150"
        >
          {user ? (
            /* Signed-In State */
            <div className="space-y-3">
              {/* Profile Card Header */}
              <div className="pb-3 border-b border-line flex items-start justify-between">
                <div className="space-y-0.5">
                  <p className="font-medium text-ink text-sm leading-tight">{user.name}</p>
                  <p className="text-[11px] text-muted font-mono truncate max-w-[170px]">{user.email}</p>
                </div>
                <Badge
                  variant={user.role === 'admin' ? 'ink' : user.sellerProfileId ? 'verified' : 'mist'}
                  size="sm"
                >
                  {user.role === 'admin' ? 'Admin' : user.sellerProfileId ? 'Seller' : 'Buyer'}
                </Badge>
              </div>

              {/* Shopping & Wardrobe */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-widest text-muted block mb-1">
                  Your Wardrobe
                </span>
                <Link
                  to={ROUTES.ORDERS}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-ink hover:bg-mist transition-colors"
                >
                  <Package className="w-3.5 h-3.5 text-muted" />
                  <span>My Orders & Tracking</span>
                </Link>
                <Link
                  to={ROUTES.RENTALS}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-ink hover:bg-mist transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-muted" />
                  <span>My Rental Wardrobe</span>
                </Link>
                <Link
                  to={ROUTES.WISHLIST}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-ink hover:bg-mist transition-colors"
                >
                  <Heart className="w-3.5 h-3.5 text-muted" />
                  <span>Saved Items (Wishlist)</span>
                </Link>
                <Link
                  to={ROUTES.PROFILE}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-ink hover:bg-mist transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-muted" />
                  <span>Account Settings & Address</span>
                </Link>
              </div>

              {/* Portals & Management */}
              <div className="pt-2 border-t border-line space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-widest text-muted block mb-1">
                  Portals & Roles
                </span>
                <Link
                  to={ROUTES.SELLER_DASHBOARD}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-ink hover:bg-mist transition-colors font-medium"
                >
                  <Store className="w-3.5 h-3.5 text-ink" />
                  <span>Seller Dashboard</span>
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to={ROUTES.ADMIN}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 py-1.5 px-2 text-ink hover:bg-mist transition-colors font-medium"
                  >
                    <Shield className="w-3.5 h-3.5 text-ink" />
                    <span>Admin Governance Portal</span>
                  </Link>
                )}
              </div>

              {/* Fast Demo Role Switcher */}
              <div className="pt-2 border-t border-line space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-widest text-muted flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Quick Switch Role
                </span>
                <div className="grid grid-cols-3 gap-1 text-[10px] font-medium">
                  {DEMO_USERS.map((demo) => (
                    <button
                      key={demo.id}
                      type="button"
                      onClick={() => handleSwitchDemo(demo)}
                      className={`p-1 border text-center transition-colors truncate ${
                        user.id === demo.id ? 'border-ink bg-mist font-bold' : 'border-line hover:border-ink'
                      }`}
                    >
                      {demo.role === 'admin' ? 'Admin' : demo.sellerProfileId ? 'Seller' : 'Buyer'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sign Out */}
              <div className="pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={handleSignOut}
                  data-testid="header-signout-btn"
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 text-danger hover:bg-red-50 transition-colors font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            /* Signed-Out State */
            <div className="space-y-3">
              <Button
                variant="primary"
                size="sm"
                className="w-full py-2 uppercase tracking-widest text-[11px]"
                onClick={() => {
                  setIsOpen(false);
                  navigate(ROUTES.AUTH);
                }}
                data-testid="dropdown-signin-btn"
              >
                Sign In
              </Button>

              <div className="text-center text-[11px] text-muted">
                New customer?{' '}
                <Link
                  to={ROUTES.AUTH}
                  onClick={() => setIsOpen(false)}
                  className="text-ink underline hover:opacity-80 font-medium"
                >
                  Create account
                </Link>
              </div>

              {/* 1-Click Demo Profiles */}
              <div className="pt-3 border-t border-line space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-muted block">
                  1-Click Demo Accounts
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSwitchDemo(DEMO_USERS[0]!)}
                    className="p-1.5 border border-line hover:border-ink text-left flex items-center justify-between text-ink transition-colors"
                  >
                    <span>Buyer: Aarav Patel</span>
                    <span className="text-[10px] font-mono text-muted">Consumer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchDemo(DEMO_USERS[1]!)}
                    className="p-1.5 border border-line hover:border-ink text-left flex items-center justify-between text-ink transition-colors"
                  >
                    <span>Seller: Kavya Sharma</span>
                    <span className="text-[10px] font-mono text-muted">Boutique</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchDemo(DEMO_USERS[2]!)}
                    className="p-1.5 border border-line hover:border-ink text-left flex items-center justify-between text-ink transition-colors"
                  >
                    <span>Platform Admin</span>
                    <span className="text-[10px] font-mono text-muted">Ops</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

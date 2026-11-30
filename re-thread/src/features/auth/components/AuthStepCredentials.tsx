import React, { useState, useMemo } from 'react';
import { Button, Input } from '@/shared/ui';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ShieldCheck, Sparkles, Building2 } from 'lucide-react';
import type { User } from '@/shared/types';

export interface AuthStepCredentialsProps {
  onGoogleSignIn: () => void;
  onSubmitEmail: (
    email: string,
    mode: 'login' | 'signup',
    extra?: { name?: string; accountType?: 'buyer' | 'seller' }
  ) => void;
  onDemoLogin?: (demoUser: User) => void;
}

const DEMO_ACCOUNTS: User[] = [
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

export const AuthStepCredentials: React.FC<AuthStepCredentialsProps> = ({
  onGoogleSignIn,
  onSubmitEmail,
  onDemoLogin,
}) => {
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accountType, setAccountType] = useState<'buyer' | 'seller'>('buyer');
  const [error, setError] = useState('');

  // Password strength evaluation
  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: 'bg-line' };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password) || /[A-Z]/.test(password)) score += 1;

    if (score === 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (score === 2) return { score: 2, label: 'Medium', color: 'bg-amber-500' };
    return { score: 3, label: 'Strong', color: 'bg-emerald-600' };
  }, [password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'signup' && !name.trim()) {
      setError('Please provide your full name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    onSubmitEmail(email, tab, { name: name.trim(), accountType });
  };

  return (
    <div className="space-y-6 text-left" data-testid="auth-credentials-step">
      {/* Quick Google Sign-In */}
      <Button
        variant="secondary"
        size="md"
        className="w-full relative py-3 border border-line hover:border-ink transition-colors"
        onClick={onGoogleSignIn}
        data-testid="auth-google-btn"
      >
        <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        Continue with Google
      </Button>

      <p className="text-[11px] text-muted text-center -mt-3">
        <span>If Google Sign-In fails or is unavailable, use email and password below.</span>
      </p>

      {/* Divider */}
      <div className="relative flex items-center justify-center">
        <div className="border-t border-line w-full" />
        <span className="bg-paper px-3 text-[11px] font-mono uppercase tracking-widest text-muted">
          Or with Email
        </span>
      </div>

      {/* Login vs Sign Up Tabs */}
      <div className="flex border-b border-line">
        <button
          type="button"
          onClick={() => {
            setTab('login');
            setError('');
          }}
          data-testid="auth-tab-login"
          className={`flex-1 pb-2.5 text-xs uppercase tracking-widest font-medium border-b-2 transition-colors ${
            tab === 'login' ? 'border-ink text-ink font-semibold' : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('signup');
            setError('');
          }}
          data-testid="auth-tab-signup"
          className={`flex-1 pb-2.5 text-xs uppercase tracking-widest font-medium border-b-2 transition-colors ${
            tab === 'signup' ? 'border-ink text-ink font-semibold' : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name input (Sign Up Only) */}
        {tab === 'signup' && (
          <div>
            <Input
              label="Full Name *"
              type="text"
              required
              placeholder="e.g. Priya Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              leftIcon={<UserIcon className="h-4 w-4 text-muted" />}
              data-testid="auth-name-input"
            />
          </div>
        )}

        {/* Account Type Selector (Sign Up Only) */}
        {tab === 'signup' && (
          <div className="space-y-1.5">
            <label className="block text-[11px] uppercase tracking-wider text-muted font-medium">
              I want to:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAccountType('buyer')}
                className={`py-2 px-3 border text-left flex items-center gap-2 transition-colors ${
                  accountType === 'buyer' ? 'border-ink bg-mist/60 text-ink font-medium' : 'border-line text-muted'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="text-xs">Shop & Rent</span>
              </button>
              <button
                type="button"
                onClick={() => setAccountType('seller')}
                className={`py-2 px-3 border text-left flex items-center gap-2 transition-colors ${
                  accountType === 'seller' ? 'border-ink bg-mist/60 text-ink font-medium' : 'border-line text-muted'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span className="text-xs">Sell & Rent Out</span>
              </button>
            </div>
          </div>
        )}

        {/* Email */}
        <Input
          label="Email Address *"
          type="email"
          required
          placeholder="your.email@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="h-4 w-4 text-muted" />}
          data-testid="auth-email-input"
        />

        {/* Password with Show/Hide toggle */}
        <div className="relative">
          <Input
            label="Password *"
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4 text-muted" />}
            data-testid="auth-password-input"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2.5 top-[29px] text-muted hover:text-ink p-1 focus:outline-none"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Password Strength Meter (Sign Up Only) */}
        {tab === 'signup' && password.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] text-muted font-mono">
              <span>Security strength:</span>
              <span className="font-medium text-ink">{passwordStrength.label}</span>
            </div>
            <div className="grid grid-cols-3 gap-1 h-1">
              {[1, 2, 3].map((level) => (
                <div
                  key={level}
                  className={`h-full transition-colors ${
                    level <= passwordStrength.score ? passwordStrength.color : 'bg-line'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {error && <p className="text-xs text-danger">{error}</p>}

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full py-2.5 uppercase tracking-widest text-xs"
          data-testid="auth-submit-btn"
        >
          {tab === 'signup' ? 'Create Account & Continue' : 'Sign In'}
        </Button>
      </form>

      {/* Presentation Fast-Switch Demo Accounts */}
      {onDemoLogin && (
        <div className="pt-4 border-t border-line space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-muted" /> Demo Profiles (1-Click Test)
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => onDemoLogin(DEMO_ACCOUNTS[0]!)}
              className="p-1.5 border border-line bg-mist/30 hover:border-ink hover:bg-mist text-ink text-center transition-colors font-medium truncate"
              title="Aarav (Buyer)"
            >
              Buyer (Aarav)
            </button>
            <button
              type="button"
              onClick={() => onDemoLogin(DEMO_ACCOUNTS[1]!)}
              className="p-1.5 border border-line bg-mist/30 hover:border-ink hover:bg-mist text-ink text-center transition-colors font-medium truncate"
              title="Kavya (Seller)"
            >
              Seller (Kavya)
            </button>
            <button
              type="button"
              onClick={() => onDemoLogin(DEMO_ACCOUNTS[2]!)}
              className="p-1.5 border border-line bg-mist/30 hover:border-ink hover:bg-mist text-ink text-center transition-colors font-medium truncate"
              title="Platform Admin"
            >
              Admin Ops
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

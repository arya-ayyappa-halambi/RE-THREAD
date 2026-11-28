import React, { useState, useEffect } from 'react';
import { Button, Input, Chip, AddressAutocompleteInput } from '@/shared/ui';
import {
  getLiveDeviceLocation,
  extractLocalityFromAddress,
} from '@/shared/lib/geolocation';
import { MapPin, Navigation, Loader2 } from 'lucide-react';
import type { Category, Occasion } from '@/shared/types';
import { useUIStore } from '@/stores/ui.store';

export interface OnboardingData {
  name: string;
  phone: string;
  locality: string;
  addressLine?: string;
  pincode?: string;
  categories: Category[];
  occasions: Occasion[];
}

export interface AuthStepOnboardingProps {
  initialEmail: string;
  initialName?: string;
  initialLocality?: string;
  onComplete: (data: OnboardingData) => void;
}

export const AuthStepOnboarding: React.FC<AuthStepOnboardingProps> = ({
  initialName = '',
  initialLocality = 'Basavanagudi',
  onComplete,
}) => {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState(initialLocality);
  const [addressLine, setAddressLine] = useState('');
  const [pincode, setPincode] = useState('560004');
  const [selectedCats, setSelectedCats] = useState<Category[]>(['men']);
  const [selectedOccasions, setSelectedOccasions] = useState<Occasion[]>(['brunch', 'festive']);
  const [error, setError] = useState('');
  const [isGpsActive, setIsGpsActive] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  // Automatically detect live location on mount if allowed
  useEffect(() => {
    let isMounted = true;
    if (typeof window !== 'undefined' && navigator.geolocation) {
      setIsDetectingGps(true);
      getLiveDeviceLocation()
        .then((res) => {
          if (!isMounted) return;
          if (res.locality) {
            setLocality(res.locality);
            setIsGpsActive(true);
          }
          if (res.addressLine && !addressLine) {
            setAddressLine(res.addressLine);
          }
          if (res.pincode) {
            setPincode(res.pincode);
          }
        })
        .catch(() => {
          // Keep current fallback if location permission denied
        })
        .finally(() => {
          if (isMounted) setIsDetectingGps(false);
        });
    }
    return () => {
      isMounted = false;
    };
  }, []);

  const handleDetectLiveLocation = async () => {
    setIsDetectingGps(true);
    try {
      const res = await getLiveDeviceLocation();
      if (res.locality) {
        setLocality(res.locality);
        setIsGpsActive(true);
      }
      if (res.addressLine) {
        setAddressLine(res.addressLine);
      }
      if (res.pincode) {
        setPincode(res.pincode);
      }
    } catch (err: any) {
      useUIStore.getState().addToast({
        type: 'error',
        message: err.message || 'Unable to retrieve GPS coordinates. Please allow location permissions in your browser.',
      });
    } finally {
      setIsDetectingGps(false);
    }
  };

  const categories: { label: string; value: Category }[] = [
    { label: "Women's", value: 'women' },
    { label: "Men's", value: 'men' },
    { label: 'Unisex', value: 'unisex' },
  ];

  const occasions: { label: string; value: Occasion }[] = [
    { label: 'Brunch', value: 'brunch' },
    { label: 'Daily Wear', value: 'daily' },
    { label: 'Festive & Ethnic', value: 'festive' },
    { label: 'Weddings & Receptions', value: 'wedding' },
    { label: 'Cocktails & Club', value: 'club' },
    { label: 'Travel & Vacation', value: 'vacation' },
    { label: 'College & Casual', value: 'college' },
    { label: 'Work & Formal', value: 'formal' },
  ];

  const toggleCategory = (cat: Category) => {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleOccasion = (occ: Occasion) => {
    setSelectedOccasions((prev) =>
      prev.includes(occ) ? prev.filter((o) => o !== occ) : [...prev, occ]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide your name.');
      return;
    }
    setError('');
    onComplete({
      name,
      phone,
      locality,
      addressLine,
      pincode,
      categories: selectedCats,
      occasions: selectedOccasions,
    });
  };

  const handleAddressSelect = (addr: string, loc?: string, pin?: string) => {
    setAddressLine(addr);
    const resolved = loc || extractLocalityFromAddress(addr);
    if (resolved) {
      setLocality(resolved);
      setIsGpsActive(true);
    }
    if (pin) setPincode(pin);
  };

  return (
    <div className="space-y-6 text-left" data-testid="auth-onboarding-step">
      <div>
        <span className="text-[10px] font-mono uppercase tracking-widest text-muted">Step 4 of 4</span>
        <h3 className="text-base font-semibold uppercase tracking-wider text-ink">
          Personalize Your Closet
        </h3>
        <p className="text-xs text-muted mt-1">
          Your neighborhood is determined by your live device location to seed your personalized feed.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Full Name"
          required
          placeholder="e.g. Arya Patel"
          value={name}
          onChange={(e) => setName(e.target.value)}
          data-testid="onboarding-name-input"
        />

        {/* Live Location & Address Autocomplete */}
        <AddressAutocompleteInput
          label="Living / Delivery Address"
          value={addressLine}
          onChange={handleAddressSelect}
          placeholder="Type building, street or detect GPS location..."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Phone Number"
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            data-testid="onboarding-phone-input"
          />

          {/* Bengaluru Locality (Decided solely by Live Location) */}
          <div className="space-y-1.5" data-testid="onboarding-locality-display">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-wider text-muted font-medium block">
                Bengaluru Locality
              </label>
              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Location Only
              </span>
            </div>

            <div className="flex items-center gap-2 border border-line bg-paper px-3 py-2 rounded-sm min-h-[42px]">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium text-ink block truncate leading-tight">
                  {locality || 'Detecting live location...'}
                </span>
                <span className="text-[10px] text-muted font-mono block">
                  {isGpsActive ? '📍 GPS calibrated neighborhood' : 'Bengaluru Zone'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleDetectLiveLocation}
                disabled={isDetectingGps}
                title="Re-detect live GPS location"
                className="text-[11px] font-mono text-ink hover:underline flex items-center gap-1 text-right disabled:opacity-50 shrink-0 border border-line px-2 py-1 rounded bg-mist/30"
              >
                {isDetectingGps ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" /> Detecting...
                  </>
                ) : (
                  <>
                    <Navigation className="w-3 h-3 text-ink" /> Live GPS
                  </>
                )}
              </button>
            </div>
            <p className="text-[10.5px] text-muted">
              Auto-calibrated from device GPS &amp; address to show vintage collections near you.
            </p>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-muted font-medium block">
            What styles are you shopping for?
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Chip
                key={c.value}
                label={c.label}
                active={selectedCats.includes(c.value)}
                onClick={() => toggleCategory(c.value)}
              />
            ))}
          </div>
        </div>

        {/* Occasions */}
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-muted font-medium block">
            Occasions you care about
          </label>
          <div className="flex flex-wrap gap-1.5">
            {occasions.map((o) => (
              <Chip
                key={o.value}
                label={o.label}
                active={selectedOccasions.includes(o.value)}
                onClick={() => toggleOccasion(o.value)}
              />
            ))}
          </div>
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full"
          data-testid="onboarding-finish-btn"
        >
          Complete Setup & Start Browsing
        </Button>
      </form>
    </div>
  );
};


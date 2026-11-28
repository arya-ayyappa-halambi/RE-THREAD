import React, { useState, useEffect, useRef } from 'react';
import {
  getLiveDeviceLocation,
  searchAddressPredictions,
  extractLocalityFromAddress,
  type AddressSuggestion,
} from '@/shared/lib/geolocation';
import { MapPin, Navigation, Loader2, Check } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { useUIStore } from '@/stores';

export interface AddressAutocompleteInputProps {
  value: string;
  onChange: (address: string, locality?: string, pincode?: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export const AddressAutocompleteInput: React.FC<AddressAutocompleteInputProps> = ({
  value,
  onChange,
  label = 'Delivery / Living Address',
  placeholder = 'Start typing address, street, or building...',
  required = false,
  className,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [detectedLocality, setDetectedLocality] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value;
    setInputValue(nextVal);
    const loc = extractLocalityFromAddress(nextVal);
    onChange(nextVal, loc);

    if (nextVal.length >= 2) {
      const results = await searchAddressPredictions(nextVal);
      setSuggestions(results);
      setIsOpen(results.length > 0);
    } else {
      setSuggestions([]);
      setIsOpen(false);
    }
  };

  const handleSelectSuggestion = (s: AddressSuggestion) => {
    setInputValue(s.fullAddress);
    onChange(s.fullAddress, s.locality, s.pincode);
    setDetectedLocality(s.locality);
    setIsOpen(false);
  };

  const handleDetectLocation = async () => {
    setLocating(true);
    try {
      const res = await getLiveDeviceLocation();
      const addr = res.addressLine || `${res.locality}, ${res.city}`;
      setInputValue(addr);
      onChange(addr, res.locality, res.pincode);
      setDetectedLocality(res.locality || null);
    } catch (err: any) {
      useUIStore.getState().addToast({
        type: 'warn',
        message: err.message || 'Could not fetch device location. Please allow permissions.',
      });
    } finally {
      setLocating(false);
    }
  };

  return (
    <div ref={containerRef} className={cn('relative space-y-1.5', className)}>
      <div className="flex items-center justify-between">
        {label && (
          <label className="text-xs uppercase tracking-wider text-muted font-medium block">
            {label} {required && <span className="text-danger">*</span>}
          </label>
        )}
        <button
          type="button"
          onClick={handleDetectLocation}
          disabled={locating}
          className="text-[11px] font-mono text-ink hover:underline flex items-center gap-1.5 text-right disabled:opacity-50"
        >
          {locating ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin text-ink" />
              <span>Acquiring GPS...</span>
            </>
          ) : (
            <>
              <Navigation className="w-3 h-3 text-ink" />
              <span>Use Live GPS Location</span>
            </>
          )}
        </button>
      </div>

      <div className="relative">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          required={required}
          className="w-full px-3 py-2 bg-paper border border-line text-ink text-xs placeholder:text-muted/60 focus:border-ink focus:outline-none transition-colors"
        />
        {detectedLocality && (
          <span className="absolute right-2.5 top-2 text-[10px] font-mono bg-mist px-1.5 py-0.5 border border-line text-muted flex items-center gap-1">
            <Check className="w-2.5 h-2.5 text-ok" /> {detectedLocality}
          </span>
        )}
      </div>

      {/* Google Maps-style Autocomplete Dropdown */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-paper border border-line shadow-lg z-50 divide-y divide-line max-h-56 overflow-y-auto">
          {suggestions.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelectSuggestion(s)}
              className="w-full px-3 py-2 text-left hover:bg-mist/40 transition-colors flex items-start gap-2.5 text-xs group"
            >
              <MapPin className="w-4 h-4 text-muted group-hover:text-ink shrink-0 mt-0.5" />
              <div className="space-y-0.5 truncate">
                <p className="font-medium text-ink truncate">{s.mainText}</p>
                <p className="text-[11px] text-muted truncate">{s.secondaryText}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

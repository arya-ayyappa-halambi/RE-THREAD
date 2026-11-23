import React, { useState } from 'react';
import { seller as sellerService } from '@/services';
import { Badge, Button } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { Store, ShieldCheck, MapPin, Clock, FileCheck } from 'lucide-react';

export const SellerStorePage: React.FC = () => {
  const { addToast } = useUIStore();
  const [storeName, setStoreName] = useState('Indira Wardrobe Curations');
  const [locality, setLocality] = useState('Indiranagar');
  const [bio, setBio] = useState('Curated authentic ethnic and contemporary designer garments in Bengaluru.');
  const [address, setAddress] = useState('100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru');
  const [gstin, setGstin] = useState('29AABCU9603R1ZM');
  const [licenseNo, setLicenseNo] = useState('KA-BLR-2024-8841');
  const [hours, setHours] = useState('10:00 AM – 8:00 PM (Tue–Sun)');
  const [reachKm, setReachKm] = useState(12);
  const [verifiedStatus, setVerifiedStatus] = useState<'none' | 'pending' | 'auto' | 'admin'>('none');
  const [saving, setSaving] = useState(false);

  const handleSaveStore = async () => {
    setSaving(true);
    try {
      await sellerService.updateStore({ address, gstin, licenseNo, hours, reachKm });
      addToast({ type: 'success', message: 'Store profile updated successfully!' });
    } catch {
      addToast({ type: 'error', message: 'Could not update store profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleApplyVerification = async () => {
    try {
      await sellerService.applyForVerification();
      setVerifiedStatus('pending');
      addToast({ type: 'info', message: 'Verification application submitted for Admin review.' });
    } catch {
      addToast({ type: 'error', message: 'Could not submit verification request.' });
    }
  };

  return (
    <div data-testid="seller-store-page" className="max-w-[800px] mx-auto space-y-8">
      <div className="pb-4 border-b border-line">
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Storefront</span>
        <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Store Profile & Verification</h1>
      </div>

      {/* Verification Card */}
      <div className="p-5 border border-line bg-paper flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-mist border border-line flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-ink" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider font-medium text-ink">Marketplace Verification</span>
              <Badge variant={verifiedStatus === 'pending' ? 'warn' : 'mist'} size="sm">
                {verifiedStatus === 'pending' ? 'Pending Review' : 'Unverified'}
              </Badge>
            </div>
            <p className="text-[11px] text-muted mt-0.5">
              Verified stores receive a verified blue tick and a 1.3x boost in Recommended searches.
            </p>
          </div>
        </div>

        {verifiedStatus === 'none' && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleApplyVerification}
            data-testid="apply-verification-btn"
            className="shrink-0"
          >
            <FileCheck className="w-3.5 h-3.5 mr-1.5" /> Apply for Badge
          </Button>
        )}
      </div>

      {/* Basic Info */}
      <div className="border border-line bg-paper p-6 space-y-4 text-xs">
        <h2 className="text-xs uppercase tracking-wider font-medium text-ink pb-2 border-b border-line flex items-center gap-2">
          <Store className="w-4 h-4 text-ink" /> Public Store Information
        </h2>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Store Display Name</label>
          <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full border border-line p-2 text-ink bg-paper" />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Locality / Hub</label>
          <input type="text" value={locality} onChange={(e) => setLocality(e.target.value)} className="w-full border border-line p-2 text-ink bg-paper" />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Bio & Story</label>
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full border border-line p-2 text-ink bg-paper" />
        </div>
      </div>

      {/* Offline Store Credentials */}
      <div className="border border-line bg-paper p-6 space-y-4 text-xs">
        <h2 className="text-xs uppercase tracking-wider font-medium text-ink pb-2 border-b border-line flex items-center gap-2">
          <MapPin className="w-4 h-4 text-ink" /> Offline Store & Trade Details (Bengaluru)
        </h2>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Physical Address</label>
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full border border-line p-2 text-ink bg-paper" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">GSTIN (Masked)</label>
            <input type="text" value={gstin} onChange={(e) => setGstin(e.target.value)} className="w-full border border-line p-2 text-ink font-mono bg-paper" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Trade Licence No.</label>
            <input type="text" value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} className="w-full border border-line p-2 text-ink font-mono bg-paper" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Opening Hours
            </label>
            <input type="text" value={hours} onChange={(e) => setHours(e.target.value)} className="w-full border border-line p-2 text-ink bg-paper" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-muted mb-1 font-medium">Hyperlocal Meetup Radius (km)</label>
            <input type="number" value={reachKm} onChange={(e) => setReachKm(Number(e.target.value))} className="w-full border border-line p-2 text-ink font-mono bg-paper" />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button variant="primary" size="md" isLoading={saving} onClick={handleSaveStore} data-testid="save-store-btn">
          Save Store Profile
        </Button>
      </div>
    </div>
  );
};

export default SellerStorePage;

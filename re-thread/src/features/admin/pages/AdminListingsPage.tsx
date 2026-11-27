import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { admin as adminService } from '@/services';
import type { Listing } from '@/shared/types';
import { Button, Badge, Skeleton, EmptyState } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { AlertTriangle, Check, Trash2, Tag, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AdminListingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminService.flaggedListings()
      .then((data) => { if (active) setListings(data); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleDecision = async (listingId: string, approved: boolean) => {
    setProcessingId(listingId);
    try {
      await adminService.decideListing(listingId, {
        approved,
        reason: approved ? 'Admin approved photo quality override.' : 'Rejected due to photo guideline violation.',
      });
      setListings((prev) => prev.filter((l) => l.id !== listingId));
      addToast({
        type: approved ? 'success' : 'info',
        message: approved ? 'Listing approved and set to LIVE.' : 'Listing removed and set to PAUSED.',
      });
    } catch {
      addToast({ type: 'error', message: 'Could not process listing decision.' });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div data-testid="admin-listings-page" className="space-y-6">
      {/* Top Admin Navigation */}
      <div className="flex border-b border-line gap-6 text-xs uppercase tracking-widest font-mono overflow-x-auto pb-1">
        <Link to={ROUTES.ADMIN} className="pb-2 text-muted hover:text-ink transition-colors">
          Overview
        </Link>
        <Link to={ROUTES.ADMIN_USERS} className="pb-2 text-muted hover:text-ink transition-colors">
          User Directory
        </Link>
        <Link to={ROUTES.ADMIN_VERIFICATION} className="pb-2 text-muted hover:text-ink transition-colors">
          Verifications
        </Link>
        <Link to={ROUTES.ADMIN_LISTINGS} className="border-b-2 border-ink pb-2 text-ink font-semibold">
          Flagged AI
        </Link>
        <Link to={ROUTES.ADMIN_COMPLAINTS} className="pb-2 text-muted hover:text-ink transition-colors">
          Grievances
        </Link>
      </div>
      <div className="pb-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Catalog Audit</span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">AI-Flagged Listings</h1>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={listings.length > 0 ? 'danger' : 'ok'} size="sm">
            {listings.length} Flagged
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(ROUTES.SELL)}
            className="uppercase tracking-wider text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Garment</span>
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : listings.length === 0 ? (
        <EmptyState
          icon={<Tag className="h-10 w-10 stroke-[1.25]" />}
          title="No Flagged Listings"
          description="All garments have successfully cleared the AI photo quality audit or have already been reviewed."
        />
      ) : (
        <div className="divide-y divide-line border border-line bg-paper">
          {listings.map((l) => (
            <div key={l.id} data-testid={`flagged-item-${l.id}`} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-20 bg-mist border border-line shrink-0 overflow-hidden">
                  <img src={l.images[0] ?? '/mock/kurta.jpg'} alt={l.title} className="w-full h-full object-cover" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm font-medium text-ink">{l.title}</h2>
                    <Badge variant="danger" size="sm">AI Flagged</Badge>
                    <span className="text-[11px] font-mono text-muted uppercase">Code: {l.code}</span>
                  </div>
                  <p className="text-xs text-muted font-mono">
                    Brand: {l.brand} · Price: {formatINR(l.price)} · Seller: {l.sellerId}
                  </p>
                  <p className="text-xs text-danger flex items-center gap-1 font-mono pt-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Flag reason: Image quality or watermark issue detected during submission</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={processingId === l.id}
                  onClick={() => handleDecision(l.id, false)}
                  data-testid={`reject-listing-btn-${l.id}`}
                  className="text-danger hover:border-danger"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={processingId === l.id}
                  onClick={() => handleDecision(l.id, true)}
                  data-testid={`approve-listing-btn-${l.id}`}
                >
                  <Check className="w-3.5 h-3.5 mr-1" /> Approve (Live)
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminListingsPage;

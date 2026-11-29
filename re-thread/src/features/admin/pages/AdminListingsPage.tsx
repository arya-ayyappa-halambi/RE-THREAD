import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { admin as adminService, catalog as catalogService, selling as sellingService } from '@/services';
import type { Listing } from '@/shared/types';
import { Button, Badge, Skeleton, EmptyState, ConfirmDeleteModal } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { AlertTriangle, Check, Trash2, Tag, Plus, Edit, Search, ShieldCheck, Lock } from 'lucide-react';
import { EditListingModal } from '@/features/selling/components/EditListingModal';

export const AdminListingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const [tab, setTab] = useState<'all' | 'flagged'>('all');
  const [flaggedListings, setFlaggedListings] = useState<Listing[]>([]);
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [deletingListing, setDeletingListing] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [flaggedRes, catalogRes] = await Promise.allSettled([
        adminService.flaggedListings(),
        catalogService.search({ pageSize: 100 }),
      ]);
      if (flaggedRes.status === 'fulfilled') setFlaggedListings(flaggedRes.value);
      if (catalogRes.status === 'fulfilled') setAllListings(catalogRes.value.items);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDecision = async (listingId: string, approved: boolean) => {
    setProcessingId(listingId);
    try {
      await adminService.decideListing(listingId, {
        approved,
        reason: approved ? 'Admin approved photo quality override.' : 'Rejected due to photo guideline violation.',
      });
      setFlaggedListings((prev) => prev.filter((l) => l.id !== listingId));
      addToast({
        type: approved ? 'success' : 'info',
        message: approved ? 'Listing approved and set to LIVE.' : 'Listing removed and set to PAUSED.',
      });
      loadData();
    } catch {
      addToast({ type: 'error', message: 'Could not process listing decision.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingListing) return;

    setDeleting(true);
    try {
      await sellingService.deleteListing(deletingListing.id);
      setAllListings((prev) => prev.filter((l) => l.id !== deletingListing.id));
      setFlaggedListings((prev) => prev.filter((l) => l.id !== deletingListing.id));
      addToast({ type: 'info', message: `Listing "${deletingListing.title}" removed by admin.` });
      setDeletingListing(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not delete listing.';
      addToast({ type: 'error', message: msg });
    } finally {
      setDeleting(false);
    }
  };

  const filteredAllListings = allListings.filter((l) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      (l.title || '').toLowerCase().includes(q) ||
      (l.code || '').toLowerCase().includes(q) ||
      (l.brand || '').toLowerCase().includes(q) ||
      (l.sellerId || '').toLowerCase().includes(q) ||
      (l.locality || '').toLowerCase().includes(q)
    );
  });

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
          Catalog Management
        </Link>
        <Link to={ROUTES.ADMIN_COMPLAINTS} className="pb-2 text-muted hover:text-ink transition-colors">
          Grievances
        </Link>
      </div>

      {/* Header */}
      <div className="pb-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Platform Catalog</span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Catalog &amp; Inventory Controls</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(ROUTES.SELL_NEW)}
            className="uppercase tracking-wider text-xs flex items-center gap-1.5"
            data-testid="admin-add-garment-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Garment</span>
          </Button>
        </div>
      </div>

      {/* Admin rule notice */}
      <div className="p-3 bg-mist/70 border border-line text-xs font-mono flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-ink shrink-0" />
        <span className="text-muted">
          <strong className="text-ink uppercase">Admin Policy:</strong> Administrators can edit details, categorize, and remove/delete any garment. Seller listing prices are strictly protected and cannot be modified by admins.
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-line gap-4 text-xs">
        <button
          type="button"
          onClick={() => setTab('all')}
          data-testid="admin-listings-tab-all"
          className={`pb-2.5 uppercase tracking-wider font-mono transition-colors ${
            tab === 'all'
              ? 'border-b-2 border-ink text-ink font-semibold'
              : 'text-muted hover:text-ink'
          }`}
        >
          All Listings ({allListings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('flagged')}
          data-testid="admin-listings-tab-flagged"
          className={`pb-2.5 uppercase tracking-wider font-mono transition-colors flex items-center gap-1.5 ${
            tab === 'flagged'
              ? 'border-b-2 border-ink text-ink font-semibold'
              : 'text-muted hover:text-ink'
          }`}
        >
          <span>AI-Flagged Queue</span>
          {flaggedListings.length > 0 && (
            <span className="px-1.5 py-0.2 bg-danger text-paper text-[10px] rounded-full">
              {flaggedListings.length}
            </span>
          )}
        </button>
      </div>

      {/* Tab: All Listings */}
      {tab === 'all' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-muted" />
            <input
              type="text"
              placeholder="Search catalog by title, code, brand, seller ID, locality..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-paper border border-line text-xs focus:border-ink focus:outline-none"
              data-testid="admin-listings-search-input"
            />
          </div>

          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
          ) : filteredAllListings.length === 0 ? (
            <EmptyState
              icon={<Tag className="h-10 w-10 stroke-[1.25]" />}
              title="No Listings Found"
              description="No garments matched your search filter."
            />
          ) : (
            <div className="divide-y divide-line border border-line bg-paper">
              {filteredAllListings.map((l) => (
                <div
                  key={l.id}
                  data-testid={`admin-listing-row-${l.id}`}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-18 bg-mist shrink-0 border border-line overflow-hidden">
                      <img src={l.images[0] ?? ''} alt={l.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          to={`/product/${l.id}`}
                          className="text-xs font-medium text-ink hover:underline truncate"
                        >
                          {l.title}
                        </Link>
                        <Badge
                          variant={l.status === 'live' ? 'ok' : l.status === 'sold' ? 'ink' : 'warn'}
                          size="sm"
                        >
                          {l.status}
                        </Badge>
                        <span className="text-[10px] font-mono text-muted uppercase">{l.code}</span>
                      </div>
                      <p className="text-[11px] text-muted font-mono uppercase">
                        Brand: {l.brand} · Type: {l.type} · Seller: {l.sellerId}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-medium text-ink">{formatINR(l.price)}</span>
                        <span className="text-[10px] text-muted font-mono flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5 text-amber-700" /> (Seller Set)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 sm:pt-0 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingListing(l)}
                      data-testid={`admin-edit-listing-btn-${l.id}`}
                    >
                      <Edit className="w-3.5 h-3.5 mr-1" /> Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={processingId === l.id || deleting}
                      onClick={() => setDeletingListing(l)}
                      data-testid={`admin-delete-listing-btn-${l.id}`}
                      className="text-danger hover:border-danger"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1 text-danger" /> Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Flagged AI Queue */}
      {tab === 'flagged' && (
        <div>
          {loading ? (
            <div className="space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-32 w-full" />)}</div>
          ) : flaggedListings.length === 0 ? (
            <EmptyState
              icon={<Tag className="h-10 w-10 stroke-[1.25]" />}
              title="No Flagged Listings"
              description="All garments have successfully cleared the AI photo quality audit or have already been reviewed."
            />
          ) : (
            <div className="divide-y divide-line border border-line bg-paper">
              {flaggedListings.map((l) => (
                <div key={l.id} data-testid={`flagged-item-${l.id}`} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-20 bg-mist border border-line shrink-0 overflow-hidden">
                      <img src={l.images[0] ?? ''} alt={l.title} className="w-full h-full object-cover" />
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
                      onClick={() => setEditingListing(l)}
                      data-testid={`admin-flagged-edit-btn-${l.id}`}
                    >
                      <Edit className="w-3.5 h-3.5 mr-1" /> Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={processingId === l.id || deleting}
                      onClick={() => setDeletingListing(l)}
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
      )}

      {/* Edit Listing Modal */}
      <EditListingModal
        open={Boolean(editingListing)}
        onOpenChange={(open) => { if (!open) setEditingListing(null); }}
        listing={editingListing}
        onListingUpdated={(updated) => {
          setAllListings((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
          setFlaggedListings((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
        }}
      />

      {/* Admin Confirm Delete Modal */}
      <ConfirmDeleteModal
        open={Boolean(deletingListing)}
        onOpenChange={(o) => { if (!o) setDeletingListing(null); }}
        title="Admin Permanent Removal"
        itemTitle={deletingListing?.title}
        description={
          deletingListing
            ? `Admin action: Permanently remove "${deletingListing.title}" (Code: ${deletingListing.code}) from the catalog? This will remove the listing from all buyer views and delete it from Cloud Firestore.`
            : undefined
        }
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default AdminListingsPage;

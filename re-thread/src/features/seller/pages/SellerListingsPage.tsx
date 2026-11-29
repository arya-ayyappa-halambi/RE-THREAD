import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { seller as sellerService, selling as sellingService } from '@/services';
import type { Listing } from '@/shared/types';
import { Badge, Button, EmptyState, Skeleton, ConfirmDeleteModal } from '@/shared/ui';
import { formatINR } from '@/shared/lib/format';
import { ROUTES } from '@/config/routes';
import { useUIStore } from '@/stores/ui.store';
import { PlusCircle, Pause, Play, Trash2, Edit } from 'lucide-react';
import { EditListingModal } from '@/features/selling/components/EditListingModal';

export const SellerListingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [deletingListing, setDeletingListing] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [filter, setFilter] = useState<'all' | 'live' | 'sold' | 'rented' | 'paused'>('all');

  useEffect(() => {
    let active = true;
    sellerService.listings()
      .then((res) => { if (active) setListings(res); })
      .catch(() => { if (active) setListings([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleToggleStatus = async (item: Listing) => {
    const nextStatus = item.status === 'live' ? 'paused' : 'live';
    try {
      const updated = await sellingService.setStatus(item.id, nextStatus);
      setListings((prev) => prev.map((l) => (l.id === item.id ? updated : l)));
      addToast({ type: 'info', message: `Listing marked as ${nextStatus}.` });
    } catch {
      addToast({ type: 'error', message: 'Could not update listing status.' });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingListing) return;
    setDeleting(true);
    try {
      await sellingService.deleteListing(deletingListing.id);
      setListings((p) => p.filter((l) => l.id !== deletingListing.id));
      addToast({ type: 'info', message: `Listing "${deletingListing.title}" permanently removed.` });
      setDeletingListing(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not delete listing.';
      addToast({ type: 'error', message: msg });
    } finally {
      setDeleting(false);
    }
  };

  const filtered = listings.filter((l) => (filter === 'all' ? true : l.status === filter));

  return (
    <div data-testid="seller-listings-page" className="max-w-[1280px] mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Inventory</span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">My Listings</h1>
        </div>
        <Button variant="primary" size="sm" onClick={() => navigate(ROUTES.SELL_NEW)} data-testid="new-listing-btn">
          <PlusCircle className="w-4 h-4 mr-1.5" /> <span>Add Garment</span>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-line text-xs">
        {(['all', 'live', 'sold', 'rented', 'paused'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            data-testid={`listings-tab-${tab}`}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 uppercase tracking-wider transition-colors shrink-0 ${
              filter === tab ? 'border-b-2 border-ink text-ink font-medium' : 'text-muted hover:text-ink'
            }`}
          >
            {tab} ({tab === 'all' ? listings.length : listings.filter((l) => l.status === tab).length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-20 w-full" />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={`No ${filter === 'all' ? '' : filter} listings`}
          description="Start selling your circular fashion to Bengaluru shoppers."
          actionLabel="Create Listing"
          onAction={() => navigate(ROUTES.SELL_NEW)}
        />
      ) : (
        <div className="divide-y divide-line border border-line bg-paper">
          {filtered.map((item) => (
            <div key={item.id} data-testid={`seller-listing-row-${item.id}`} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-18 bg-mist shrink-0 border border-line overflow-hidden">
                  <img src={item.images[0] ?? ''} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-ink truncate">{item.title}</span>
                    <Badge variant={item.status === 'live' ? 'ok' : item.status === 'sold' ? 'ink' : 'warn'} size="sm">
                      {item.status}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted font-mono uppercase">
                    Brand: {item.brand} · Size: {item.size} · Mode: {item.kind.toUpperCase()}
                  </p>
                  <p className="text-xs font-mono font-medium text-ink">{formatINR(item.price)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 sm:pt-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingListing(item)}
                  data-testid={`edit-listing-btn-${item.id}`}
                >
                  <Edit className="w-3.5 h-3.5 mr-1" /> Edit
                </Button>

                {item.status !== 'sold' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleStatus(item)}
                    data-testid={`toggle-status-btn-${item.id}`}
                  >
                    {item.status === 'live' ? (
                      <>
                        <Pause className="w-3.5 h-3.5 mr-1" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 mr-1" /> Resume
                      </>
                    )}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeletingListing(item)}
                  data-testid={`delete-listing-btn-${item.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-danger" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <EditListingModal
        open={Boolean(editingListing)}
        onOpenChange={(o) => { if (!o) setEditingListing(null); }}
        listing={editingListing}
        onListingUpdated={(up) => {
          setListings((p) => p.map((l) => (l.id === up.id ? up : l)));
        }}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingListing)}
        onOpenChange={(o) => { if (!o) setDeletingListing(null); }}
        itemTitle={deletingListing?.title}
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default SellerListingsPage;

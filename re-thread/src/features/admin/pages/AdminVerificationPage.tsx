import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { admin as adminService } from '@/services';
import type { SellerProfile } from '@/shared/types';
import { Button, Badge, Skeleton, EmptyState } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { CheckSquare, Check, X, Store, MapPin, FileText } from 'lucide-react';

export const AdminVerificationPage: React.FC = () => {
  const { addToast } = useUIStore();
  const [queue, setQueue] = useState<SellerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminService.verificationQueue()
      .then((data) => { if (active) setQueue(data); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleDecision = async (sellerId: string, approved: boolean) => {
    setProcessingId(sellerId);
    try {
      await adminService.decideVerification(sellerId, {
        approved,
        note: approved ? 'Documents verified and approved by admin.' : 'Incomplete documentation provided.',
      });
      setQueue((prev) => prev.filter((s) => s.id !== sellerId));
      addToast({
        type: approved ? 'success' : 'info',
        message: approved ? 'Seller verified and 1.3x search boost granted!' : 'Verification application rejected.',
      });
    } catch {
      addToast({ type: 'error', message: 'Could not process verification.' });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div data-testid="admin-verification-page" className="space-y-6">
      {/* Top Admin Navigation */}
      <div className="flex border-b border-line gap-6 text-xs uppercase tracking-widest font-mono overflow-x-auto pb-1">
        <Link to={ROUTES.ADMIN} className="pb-2 text-muted hover:text-ink transition-colors">
          Overview
        </Link>
        <Link to={ROUTES.ADMIN_USERS} className="pb-2 text-muted hover:text-ink transition-colors">
          User Directory
        </Link>
        <Link to={ROUTES.ADMIN_VERIFICATION} className="border-b-2 border-ink pb-2 text-ink font-semibold">
          Verifications
        </Link>
        <Link to={ROUTES.ADMIN_LISTINGS} className="pb-2 text-muted hover:text-ink transition-colors">
          Catalog Management
        </Link>
        <Link to={ROUTES.ADMIN_COMPLAINTS} className="pb-2 text-muted hover:text-ink transition-colors">
          Grievances
        </Link>
      </div>
      <div className="pb-4 border-b border-line flex items-center justify-between">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Trust & Safety</span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Seller Verification Queue</h1>
        </div>
        <Badge variant={queue.length > 0 ? 'warn' : 'ok'} size="sm">
          {queue.length} Pending Audit
        </Badge>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : queue.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-10 w-10 stroke-[1.25]" />}
          title="Verification Queue Empty"
          description="There are currently no pending store or individual seller verification applications."
        />
      ) : (
        <div className="divide-y divide-line border border-line bg-paper">
          {queue.map((s) => (
            <div key={s.id} data-testid={`verification-item-${s.id}`} className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-medium text-ink uppercase tracking-wide">{s.displayName}</h2>
                    <Badge variant="warn" size="sm">Pending Review</Badge>
                    <span className="text-[11px] font-mono px-2 py-0.5 bg-mist border border-line text-muted uppercase">
                      Type: {s.type}
                    </span>
                  </div>
                  <p className="text-xs text-muted font-mono flex items-center gap-2">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {s.locality}, {s.city}</span>
                    <span>·</span>
                    <span>Seller ID: {s.id}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={processingId === s.id}
                    onClick={() => handleDecision(s.id, false)}
                    data-testid={`reject-btn-${s.id}`}
                    className="text-danger hover:border-danger"
                  >
                    <X className="w-3.5 h-3.5 mr-1" /> Reject
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    isLoading={processingId === s.id}
                    onClick={() => handleDecision(s.id, true)}
                    data-testid={`approve-btn-${s.id}`}
                  >
                    <Check className="w-3.5 h-3.5 mr-1" /> Approve & Boost
                  </Button>
                </div>
              </div>

              {s.store && (
                <div className="p-3 bg-mist/60 border border-line text-xs space-y-1.5 font-mono">
                  <p className="font-medium text-ink flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-ink" /> Registered Storefront Dossier
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted">
                    <p><span className="text-ink">Address:</span> {s.store.address}</p>
                    <p><span className="text-ink">GSTIN:</span> {s.store.gstin}</p>
                    <p><span className="text-ink">Trade Licence:</span> {s.store.licenseNo}</p>
                    <p><span className="text-ink">Operating Hours:</span> {s.store.hours}</p>
                  </div>
                  {s.store.docs && s.store.docs.length > 0 && (
                    <div className="pt-2 border-t border-line/60 flex items-center gap-3">
                      <span className="text-muted">Attached Documents:</span>
                      {s.store.docs.map((d, idx) => (
                        <span key={idx} className="flex items-center gap-1 text-ink underline">
                          <FileText className="w-3.5 h-3.5" /> {d.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminVerificationPage;

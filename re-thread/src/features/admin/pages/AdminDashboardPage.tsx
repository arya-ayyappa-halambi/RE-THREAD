import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { admin as adminService } from '@/services';
import type { AdminStats } from '@/services/contracts/admin.contract';
import { Skeleton } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { CheckSquare, AlertTriangle, MessageSquare, ArrowRight, ShieldCheck, Users, Plus } from 'lucide-react';
import { Button } from '@/shared/ui';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminService.stats()
      .then((s) => { if (active) setStats(s); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'User Accounts',
      count: stats?.totalUsers ?? 5,
      description: 'Registered buyers, boutique sellers, and platform staff.',
      link: ROUTES.ADMIN_USERS,
      icon: Users,
      testId: 'card-users',
    },
    {
      title: 'Store Verifications',
      count: stats?.pendingVerifications ?? 0,
      description: 'Pending GST & Trade Licence seller audit applications.',
      link: ROUTES.ADMIN_VERIFICATION,
      icon: CheckSquare,
      testId: 'card-verifications',
    },
    {
      title: 'AI-Flagged Listings',
      count: stats?.flaggedListings ?? 0,
      description: 'Garments flagged during automated photo & quality audit.',
      link: ROUTES.ADMIN_LISTINGS,
      icon: AlertTriangle,
      testId: 'card-listings',
    },
    {
      title: 'Escalated Grievances',
      count: stats?.openComplaints ?? 0,
      description: 'Disputes escalated by buyers/sellers requiring mediation.',
      link: ROUTES.ADMIN_COMPLAINTS,
      icon: MessageSquare,
      testId: 'card-complaints',
    },
  ];

  return (
    <div data-testid="admin-dashboard-page" className="space-y-8">
      {/* Top Admin Navigation */}
      <div className="flex border-b border-line gap-6 text-xs uppercase tracking-widest font-mono overflow-x-auto pb-1">
        <Link to={ROUTES.ADMIN} className="border-b-2 border-ink pb-2 text-ink font-semibold">
          Overview
        </Link>
        <Link to={ROUTES.ADMIN_USERS} className="pb-2 text-muted hover:text-ink transition-colors">
          User Directory
        </Link>
        <Link to={ROUTES.ADMIN_VERIFICATION} className="pb-2 text-muted hover:text-ink transition-colors">
          Verifications
        </Link>
        <Link to={ROUTES.ADMIN_LISTINGS} className="pb-2 text-muted hover:text-ink transition-colors">
          Catalog Management
        </Link>
        <Link to={ROUTES.ADMIN_COMPLAINTS} className="pb-2 text-muted hover:text-ink transition-colors">
          Grievances
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Platform Governance</span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">Admin Operations Lite</h1>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate(ROUTES.SELL)}
          className="uppercase tracking-wider text-xs flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Garment to Catalog</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map(({ title, count, description, link, icon: Icon, testId }) => (
          <div
            key={title}
            data-testid={testId}
            onClick={() => navigate(link)}
            className="border border-line bg-paper p-6 space-y-3 cursor-pointer hover:border-ink transition-colors group"
          >
            <div className="flex items-center justify-between text-muted">
              <span className="text-xs font-mono uppercase tracking-wider">{title}</span>
              <Icon className="w-5 h-5 text-ink group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-4xl font-mono font-medium text-ink">{count}</p>
            <p className="text-xs text-muted leading-relaxed">{description}</p>
            <div className="pt-2 text-xs font-mono text-ink flex items-center gap-1 uppercase tracking-wider">
              <span>Inspect Queue</span> <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        ))}
      </div>

      <div className="border border-line bg-mist/40 p-5 flex items-start gap-3 text-xs">
        <ShieldCheck className="w-5 h-5 text-ok shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-medium text-ink uppercase tracking-wider">Automated Verification Policies Active</p>
          <p className="text-muted leading-relaxed">
            Registered offline stores with valid GST & Trade Licence receive instant auto-store badges. Sellers with ≥10 sales and ≥4.0 rating automatically unlock top-seller verification and 1.3x boost in Recommended searches.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;

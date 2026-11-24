import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { User } from '@/shared/types';
import { Button, Badge } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import {
  Shield,
  ShieldAlert,
  Users,
  CheckSquare,
  AlertTriangle,
  MessageSquare,
  ArrowRight,
  Fingerprint,
} from 'lucide-react';

export interface AdminAccountViewProps {
  user: User;
  stats?: {
    totalUsers: number;
    pendingVerifications: number;
    flaggedListings: number;
    openComplaints: number;
  };
}

export const AdminAccountView: React.FC<AdminAccountViewProps> = ({ user, stats }) => {
  const navigate = useNavigate();

  const staff = user.adminStaffInfo ?? {
    employeeId: 'RT-ADMIN-001',
    clearanceLevel: 'Tier 4 - Superadmin',
    department: 'Platform Governance & Catalog QC',
  };

  const totalUsers = stats?.totalUsers ?? 5;
  const pendingVerifications = stats?.pendingVerifications ?? 1;
  const flaggedListings = stats?.flaggedListings ?? 2;
  const openComplaints = stats?.openComplaints ?? 1;

  return (
    <div className="space-y-6" data-testid="admin-account-view">
      {/* Staff Identity & Credentials Card */}
      <div className="border border-line bg-paper p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 bg-ink text-paper flex items-center justify-center font-mono text-lg font-medium shrink-0">
              <Shield className="w-6 h-6 text-paper" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-medium text-ink">Administrative Staff Portal</h2>
                <Badge variant="ink" size="sm">
                  {staff.clearanceLevel}
                </Badge>
              </div>
              <p className="text-xs text-muted font-mono">
                {staff.department} · ID: {staff.employeeId}
              </p>
              <p className="text-[11px] text-ok font-mono pt-1 flex items-center gap-1">
                <Fingerprint className="w-3.5 h-3.5" /> High-security elevated permissions active
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(ROUTES.ADMIN)}
            data-testid="admin-portal-jump-btn"
          >
            <span>Open Admin Console</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>

        {/* Platform Live Operations Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
          <Link
            to={ROUTES.ADMIN_USERS}
            className="p-4 bg-mist/30 border border-line hover:border-ink transition-colors block group"
          >
            <div className="flex items-center justify-between text-muted group-hover:text-ink">
              <span className="text-[10px] font-mono uppercase">User Accounts</span>
              <Users className="w-4 h-4" />
            </div>
            <p className="text-2xl font-mono text-ink mt-1 font-light">{totalUsers}</p>
            <span className="text-[10px] text-muted font-mono block">Registered Users →</span>
          </Link>

          <Link
            to={ROUTES.ADMIN_VERIFICATION}
            className="p-4 bg-mist/30 border border-line hover:border-ink transition-colors block group"
          >
            <div className="flex items-center justify-between text-muted group-hover:text-ink">
              <span className="text-[10px] font-mono uppercase">Store Audits</span>
              <CheckSquare className="w-4 h-4 text-warn" />
            </div>
            <p className="text-2xl font-mono text-ink mt-1 font-light">{pendingVerifications}</p>
            <span className="text-[10px] text-muted font-mono block">Pending Review →</span>
          </Link>

          <Link
            to={ROUTES.ADMIN_LISTINGS}
            className="p-4 bg-mist/30 border border-line hover:border-ink transition-colors block group"
          >
            <div className="flex items-center justify-between text-muted group-hover:text-ink">
              <span className="text-[10px] font-mono uppercase">Flagged by AI</span>
              <AlertTriangle className="w-4 h-4 text-danger" />
            </div>
            <p className="text-2xl font-mono text-ink mt-1 font-light">{flaggedListings}</p>
            <span className="text-[10px] text-muted font-mono block">Defects & Blurs →</span>
          </Link>

          <Link
            to={ROUTES.ADMIN_COMPLAINTS}
            className="p-4 bg-mist/30 border border-line hover:border-ink transition-colors block group"
          >
            <div className="flex items-center justify-between text-muted group-hover:text-ink">
              <span className="text-[10px] font-mono uppercase">Grievances</span>
              <MessageSquare className="w-4 h-4 text-danger" />
            </div>
            <p className="text-2xl font-mono text-ink mt-1 font-light">{openComplaints}</p>
            <span className="text-[10px] text-muted font-mono block">Mediation Queue →</span>
          </Link>
        </div>
      </div>

      {/* Admin Governance Quick Tools */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to={ROUTES.ADMIN_USERS}
          className="border border-line bg-paper p-5 space-y-2 hover:border-ink transition-colors block text-left group"
        >
          <div className="flex items-center justify-between text-muted group-hover:text-ink">
            <Users className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <p className="text-sm font-medium text-ink">User Directory & RBAC</p>
          <p className="text-[11px] text-muted">Manage roles, suspend fraudulent accounts, or promote sellers.</p>
        </Link>

        <Link
          to={ROUTES.ADMIN_LISTINGS}
          className="border border-line bg-paper p-5 space-y-2 hover:border-ink transition-colors block text-left group"
        >
          <div className="flex items-center justify-between text-muted group-hover:text-ink">
            <ShieldAlert className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <p className="text-sm font-medium text-ink">AI Quality Audit Queue</p>
          <p className="text-[11px] text-muted">Inspect YOLOv8 ONNX defect bounding boxes and VLM pricing flags.</p>
        </Link>
      </div>
    </div>
  );
};

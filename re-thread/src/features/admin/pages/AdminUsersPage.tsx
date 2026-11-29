import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { admin as adminService } from '@/services';
import type { User } from '@/shared/types';
import { Button, Badge, Skeleton, EmptyState, Input } from '@/shared/ui';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import {
  Users,
  Search,
  Shield,
  ShieldAlert,
  UserCheck,
  UserX,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const { addToast } = useUIStore();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'buyer' | 'seller' | 'admin'>('all');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      const data = await adminService.listUsers();
      setUsers(data);
    } catch {
      addToast({ type: 'error', message: 'Failed to load user directory.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filtered user list
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesQuery =
        !searchQuery ||
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.locality && u.locality.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchesRole = true;
      if (roleFilter === 'admin') matchesRole = u.role === 'admin';
      else if (roleFilter === 'seller') matchesRole = Boolean(u.sellerProfileId);
      else if (roleFilter === 'buyer') matchesRole = u.role === 'user' && !u.sellerProfileId;

      return matchesQuery && matchesRole;
    });
  }, [users, searchQuery, roleFilter]);

  const handleToggleRole = async (user: User) => {
    setProcessingId(user.id);
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      const updated = await adminService.updateUserRole(user.id, newRole);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      addToast({
        type: 'success',
        message: `${user.name} is now ${newRole === 'admin' ? 'an Administrator' : 'a Standard User'}.`,
      });
    } catch {
      addToast({ type: 'error', message: 'Failed to update user role.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleToggleStatus = async (user: User) => {
    setProcessingId(user.id);
    try {
      const updated = await adminService.toggleUserStatus(user.id);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      const isNowActive = (updated.status ?? 'active') === 'active';
      addToast({
        type: isNowActive ? 'success' : 'info',
        message: `${user.name} account has been ${isNowActive ? 'activated' : 'suspended'}.`,
      });
    } catch {
      addToast({ type: 'error', message: 'Failed to toggle account status.' });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div data-testid="admin-users-page" className="space-y-6">
      {/* Top Admin Navigation */}
      <div className="flex border-b border-line gap-6 text-xs uppercase tracking-widest font-mono overflow-x-auto pb-1">
        <Link to={ROUTES.ADMIN} className="pb-2 text-muted hover:text-ink transition-colors">
          Overview
        </Link>
        <Link to={ROUTES.ADMIN_USERS} className="border-b-2 border-ink pb-2 text-ink font-semibold">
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

      {/* Header */}
      <div className="pb-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Governance & Security</span>
          <h1 className="text-2xl font-light uppercase tracking-wide text-ink mt-0.5">User Management Portal</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="mist" size="sm">
            {filteredUsers.length} of {users.length} Users
          </Badge>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative max-w-sm w-full">
          <Input
            placeholder="Search by name, email, or locality..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-muted" />}
            className="text-xs"
          />
        </div>

        {/* Role Filter Tabs */}
        <div className="flex border border-line bg-paper p-0.5 text-xs font-mono">
          {(['all', 'buyer', 'seller', 'admin'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 uppercase transition-colors ${
                roleFilter === r ? 'bg-ink text-paper font-medium' : 'text-muted hover:text-ink'
              }`}
            >
              {r === 'all' ? 'All Roles' : `${r}s`}
            </button>
          ))}
        </div>
      </div>

      {/* User Directory List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-10 w-10 stroke-[1.25]" />}
          title="No Users Match Criteria"
          description="Try broadening your search query or switching role filter tabs."
        />
      ) : (
        <div className="border border-line bg-paper divide-y divide-line">
          {filteredUsers.map((u) => {
            const isSuspended = u.status === 'suspended';
            const isSeller = Boolean(u.sellerProfileId);
            const isAdmin = u.role === 'admin';

            return (
              <div
                key={u.id}
                data-testid={`user-row-${u.id}`}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isSuspended ? 'bg-red-50/20' : 'hover:bg-mist/20'
                }`}
              >
                {/* User Info */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-mist border border-line flex items-center justify-center font-mono text-sm font-semibold text-ink shrink-0">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-ink text-sm">{u.name}</span>
                      <Badge variant={isAdmin ? 'ink' : isSeller ? 'verified' : 'mist'} size="sm">
                        {isAdmin ? 'Admin' : isSeller ? 'Verified Seller' : 'Buyer'}
                      </Badge>
                      <Badge variant={isSuspended ? 'danger' : 'ok'} size="sm">
                        {isSuspended ? 'Suspended' : 'Active'}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted font-mono">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {u.email}
                      </span>
                      {u.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {u.phone}
                        </span>
                      )}
                      {u.locality && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {u.locality}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-muted">
                      Member since {new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                      {u.twoFactorEnabled && ' · 2FA Security Protected'}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={processingId === u.id}
                    onClick={() => handleToggleRole(u)}
                    className="text-xs"
                    title={isAdmin ? 'Demote to regular user' : 'Grant administrator privileges'}
                  >
                    {isAdmin ? (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5 mr-1.5 text-muted" />
                        <span>Demote to User</span>
                      </>
                    ) : (
                      <>
                        <Shield className="w-3.5 h-3.5 mr-1.5 text-ink" />
                        <span>Make Admin</span>
                      </>
                    )}
                  </Button>

                  <Button
                    variant={isSuspended ? 'secondary' : 'outline'}
                    size="sm"
                    disabled={processingId === u.id}
                    onClick={() => handleToggleStatus(u)}
                    className={`text-xs ${isSuspended ? 'text-ok hover:border-ok' : 'text-danger hover:border-danger'}`}
                  >
                    {isSuspended ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5 mr-1 text-ok" />
                        <span>Reactivate</span>
                      </>
                    ) : (
                      <>
                        <UserX className="w-3.5 h-3.5 mr-1 text-danger" />
                        <span>Suspend</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default AdminUsersPage;

import { Outlet, NavLink, Link } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { ScrollToTop } from '@/shared/layout';
import { SetPasswordPromptBanner } from '@/features/auth/components/SetPasswordPromptBanner';
import { Shield, CheckSquare, AlertTriangle, MessageSquare, ArrowLeft } from 'lucide-react';

const ADMIN_LINKS = [
  { to: ROUTES.ADMIN, label: 'Overview', icon: Shield, end: true },
  { to: ROUTES.ADMIN_VERIFICATION, label: 'Verifications', icon: CheckSquare },
  { to: ROUTES.ADMIN_LISTINGS, label: 'Flagged Listings', icon: AlertTriangle },
  { to: ROUTES.ADMIN_COMPLAINTS, label: 'Complaints', icon: MessageSquare },
];

export function AdminLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink font-sans">
      <ScrollToTop />
      <SetPasswordPromptBanner />
      <header className="border-b border-line bg-ink text-paper px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-ok animate-pulse" />
          <span className="font-mono text-xs uppercase tracking-widest font-semibold">RE-thread Admin Lite</span>
        </div>
        <Link
          to={ROUTES.USER_HOME}
          className="text-xs font-mono text-paper/70 hover:text-paper flex items-center gap-1.5 uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
        </Link>
      </header>

      {/* Subnav Tabs */}
      <nav className="border-b border-line bg-mist/60 px-6 flex items-center gap-1 overflow-x-auto">
        {ADMIN_LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-4 py-3 text-xs font-mono uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
                isActive ? 'border-ink text-ink font-semibold bg-paper' : 'border-transparent text-muted hover:text-ink'
              }`
            }
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <main className="flex-1 p-6 max-w-[1280px] w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;

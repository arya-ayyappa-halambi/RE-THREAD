import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowRight, Sparkles } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { useAuthStore } from '@/stores/auth.store';

export interface AnnouncementBarProps {
  message?: string;
  linkText?: string;
  linkHref?: string;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({
  message,
  linkText,
  linkHref,
}) => {
  const [dismissed, setDismissed] = useState(false);
  const { user } = useAuthStore();

  if (dismissed) return null;

  // Responsive copy: clean and non-overflowing on mobile viewports
  const desktopMessage = message ?? (
    user
      ? 'Free courier on orders over ₹999 across Bengaluru'
      : 'Free courier over ₹999 across Bengaluru'
  );

  const mobileMessage = message ?? 'Free courier over ₹999 in Bengaluru';

  const desktopLinkText = linkText ?? (
    user
      ? 'Explore New Arrivals'
      : 'Sign up for early drops'
  );

  const mobileLinkText = linkText ?? (
    user
      ? 'Explore'
      : 'Sign Up'
  );

  const displayLinkHref = linkHref ?? (
    user ? ROUTES.BROWSE : ROUTES.AUTH
  );

  return (
    <div
      role="banner"
      data-testid="announcement-bar"
      className="bg-ink text-paper text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-4 flex items-center justify-between select-none"
    >
      <div className="hidden sm:block w-16 shrink-0" />

      <div className="flex-1 flex items-center justify-center text-center gap-1 sm:gap-1.5 font-normal tracking-wide min-w-0">
        {user && <Sparkles className="w-3 h-3 text-amber-300 inline shrink-0" />}
        <span className="hidden sm:inline truncate">{desktopMessage}</span>
        <span className="sm:hidden truncate">{mobileMessage}</span>
        <span className="text-paper/40">·</span>
        <Link
          to={displayLinkHref}
          data-testid="announcement-link"
          className="underline hover:text-mist inline-flex items-center gap-0.5 font-medium cursor-pointer transition-colors shrink-0"
        >
          <span className="hidden sm:inline">{desktopLinkText}</span>
          <span className="sm:hidden">{mobileLinkText}</span>
          <ArrowRight className="h-2.5 w-2.5 sm:h-3 sm:w-3 inline" />
        </Link>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-1">
        <span className="text-[11px] font-mono text-muted/80 tracking-wider hidden sm:inline">
          INR ₹
        </span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          data-testid="announcement-dismiss"
          className="text-paper/60 hover:text-paper p-1 focus-visible:outline-none"
          aria-label="Dismiss banner"
        >
          <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </button>
      </div>
    </div>
  );
};

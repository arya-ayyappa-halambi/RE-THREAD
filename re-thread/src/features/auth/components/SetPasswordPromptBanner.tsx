import React, { useState } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { KeyRound, X } from 'lucide-react';
import { SetPasswordModal } from './SetPasswordModal';

export const SetPasswordPromptBanner: React.FC = () => {
  const { user } = useAuthStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Only show if user is signed in and has NOT set a password yet
  if (!user || user.hasPassword || dismissed) {
    return null;
  }

  return (
    <>
      <aside
        aria-label="Account Security Notice"
        className="w-full bg-warn/15 border-b border-warn/30 text-ink px-4 py-2.5 transition-all text-xs"
        data-testid="set-password-prompt-banner"
      >
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-6 h-6 rounded-full bg-warn/20 flex items-center justify-center shrink-0">
              <KeyRound className="w-3.5 h-3.5 text-warn" />
            </div>
            <div className="min-w-0">
              <span className="font-medium font-mono uppercase tracking-wider text-[11px] text-ink mr-2">
                Security Notice:
              </span>
              <span className="text-muted">
                You signed in via Google and haven't set an account password yet. Set a password to enable 2FA protection and sign in if Google OAuth fails.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-2.5 py-1 bg-ink text-paper text-[11px] font-mono uppercase tracking-wider hover:bg-ink/80 transition-colors shadow-sm"
              data-testid="prompt-set-password-btn"
            >
              Set Password Now
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="text-muted hover:text-ink p-1 transition-colors"
              title="Remind me later"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <SetPasswordModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Create Account Password"
        description="Set a strong password for your account. This allows you to enable Two-Factor Authentication (2FA) and log in directly using your email and password if Google sign-in is ever unavailable."
      />
    </>
  );
};

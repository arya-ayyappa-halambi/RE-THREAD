import React, { useState, useMemo } from 'react';
import { Button, Input } from '@/shared/ui';
import { Lock, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';
import { auth } from '@/services';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';

export interface SetPasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  onSuccess?: () => void;
}

export const SetPasswordModal: React.FC<SetPasswordModalProps> = ({
  open,
  onOpenChange,
  title = 'Set Account Password',
  description = 'Create a secure password for your account to enable Two-Factor Authentication (2FA) and log in without Google.',
  onSuccess,
}) => {
  const { setUser } = useAuthStore();
  const { addToast } = useUIStore();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: 'bg-line' };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password) || /[A-Z]/.test(password)) score += 1;

    if (score === 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (score === 2) return { score: 2, label: 'Medium', color: 'bg-amber-500' };
    return { score: 3, label: 'Strong', color: 'bg-emerald-600' };
  }, [password]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }
    setError('');
    setSaving(true);

    try {
      const updatedUser = await auth.setPassword(password);
      setUser(updatedUser);
      addToast({
        type: 'success',
        message: 'Account password saved successfully! You can now use 2FA security.',
      });
      setPassword('');
      setConfirmPassword('');
      onOpenChange(false);
      onSuccess?.();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Could not save password.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/80 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="relative w-full max-w-md bg-paper p-6 border border-line space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-testid="set-password-modal"
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Account Security</span>
            <h2 className="text-lg font-light uppercase tracking-wide text-ink mt-0.5">{title}</h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="text-muted hover:text-ink p-1 focus:outline-none"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-muted leading-relaxed">{description}</p>

        {error && (
          <div className="p-3 bg-danger/10 border border-danger/30 text-danger text-xs font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              label="New Password *"
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4 text-muted" />}
              data-testid="set-password-input"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2.5 top-[29px] text-muted hover:text-ink p-1 focus:outline-none"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {password.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-muted font-mono">
                <span>Security strength:</span>
                <span className="font-medium text-ink">{passwordStrength.label}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 h-1">
                {[1, 2, 3].map((level) => (
                  <div
                    key={level}
                    className={`h-full transition-colors ${
                      passwordStrength.score >= level ? passwordStrength.color : 'bg-line'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          <Input
            label="Confirm New Password *"
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4 text-muted" />}
            data-testid="set-password-confirm-input"
          />

          <div className="pt-2 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={saving}
              data-testid="save-password-btn"
            >
              <ShieldCheck className="w-4 h-4 mr-1.5" /> Save Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

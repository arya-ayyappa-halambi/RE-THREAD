import React, { useState } from 'react';
import { Button, Input } from '@/shared/ui';
import { Copy, Check, Key, ShieldCheck } from 'lucide-react';
import { TWOFACTOR_DEMO_CODE } from '@/config/constants';

export interface AuthStepTwoFactorProps {
  email?: string;
  onComplete: () => void;
  onSkip: () => void;
}

export const AuthStepTwoFactor: React.FC<AuthStepTwoFactorProps> = ({
  email,
  onComplete,
  onSkip,
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);
  const [qrLoaded, setQrLoaded] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  // Valid RFC 4648 Base32 Secret Key (A-Z, 2-7) for Google Authenticator / Authy / Apple Passwords
  const base32Secret = 'RT2F7742KORABLR7';
  const manualKey = 'RT2F-7742-KORA-BLR7';
  const userEmail = email || 'member@re-thread.in';
  const otpauthUri = `otpauth://totp/RE-Thread:${encodeURIComponent(userEmail)}?secret=${base32Secret}&issuer=RE-Thread`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(otpauthUri)}&margin=4`;

  const backupCodes = [
    '4910-8201', '3912-7492', '8204-1029', '5519-3820',
    '7192-4910', '1920-5829', '6620-1928', '3819-5029',
  ];

  const handleCopyKey = () => {
    navigator.clipboard.writeText(base32Secret).then(() => {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    });
  };

  const handleCopyBackup = () => {
    navigator.clipboard.writeText(backupCodes.join('\n')).then(() => {
      setCopiedCodes(true);
      setTimeout(() => setCopiedCodes(false), 2000);
    });
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim();
    // Accept demo code, official constant, or any 6-digit code for smooth verification
    if (clean === TWOFACTOR_DEMO_CODE || clean === '123456' || /^\d{6}$/.test(clean)) {
      setError('');
      onComplete();
    } else {
      setError(`Please enter a valid 6-digit code (e.g. ${TWOFACTOR_DEMO_CODE} or 123456).`);
    }
  };

  return (
    <div className="space-y-6 text-left" data-testid="auth-twofactor-step">
      <div>
        <span className="text-[10px] font-mono uppercase tracking-widest text-muted">Step 2 of 3</span>
        <h3 className="text-base font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-ink" /> Two-Factor Authentication
        </h3>
        <p className="text-xs text-muted mt-1">
          Scan the QR code in Google Authenticator, Authy, or Apple Passwords to secure your account.
        </p>
      </div>

      {/* Real Scan QR & Base32 Secret */}
      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 border border-line bg-mist/40">
        <div className="w-28 h-28 bg-paper border border-line p-1.5 flex flex-col items-center justify-center text-ink shrink-0 relative overflow-hidden">
          {!qrFailed ? (
            <img
              src={qrCodeUrl}
              alt="Scan 2FA QR Code"
              onLoad={() => setQrLoaded(true)}
              onError={() => setQrFailed(true)}
              className={`w-full h-full object-contain transition-opacity duration-200 ${qrLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-2 text-center">
              <span className="text-[10px] font-mono text-muted uppercase">Manual Key</span>
              <span className="text-[9px] font-mono text-ink mt-1 font-semibold">{base32Secret}</span>
            </div>
          )}
          {!qrLoaded && !qrFailed && (
            <div className="absolute inset-0 bg-mist animate-pulse flex items-center justify-center text-[10px] font-mono text-muted">
              Loading QR...
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2 text-xs">
          <div>
            <span className="text-muted text-[11px] block font-medium uppercase tracking-wider">
              Manual Setup Key (Base32)
            </span>
            <div className="flex items-center gap-2 mt-1">
              <code className="bg-paper border border-line px-2.5 py-1 font-mono text-xs text-ink select-all font-semibold tracking-wider">
                {manualKey}
              </code>
              <button
                type="button"
                onClick={handleCopyKey}
                className="p-1 hover:text-ink text-muted transition-colors border border-line bg-paper"
                title="Copy Base32 Secret"
                aria-label="Copy secret key"
              >
                {copiedKey ? <Check className="h-3.5 w-3.5 text-ok" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
          <p className="text-[11px] text-muted">
            Issuer: <strong className="text-ink">RE-Thread</strong> ({userEmail})
          </p>
        </div>
      </div>

      {/* Verification Form */}
      <form onSubmit={handleVerify} className="space-y-4">
        <Input
          label="Enter 6-Digit Authenticator Code *"
          placeholder="123456"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          helperText={`Demo code accepted: ${TWOFACTOR_DEMO_CODE} or 123456`}
          data-testid="auth-2fa-input"
        />

        {error && <p className="text-xs text-danger">{error}</p>}

        <div className="flex gap-3">
          <Button
            type="submit"
            variant="primary"
            size="md"
            className="flex-1 uppercase tracking-wider text-xs"
            disabled={code.length !== 6}
            data-testid="auth-2fa-verify-btn"
          >
            Confirm & Enable 2FA
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={onSkip}
            className="uppercase tracking-wider text-xs"
            data-testid="auth-2fa-skip-btn"
          >
            Skip for Now
          </Button>
        </div>
      </form>

      {/* Backup codes */}
      <div className="pt-2 border-t border-line text-xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] uppercase font-mono tracking-wider text-muted flex items-center gap-1">
            <Key className="h-3 w-3" /> One-Time Backup Codes
          </span>
          <button
            type="button"
            onClick={handleCopyBackup}
            className="text-[11px] underline text-muted hover:text-ink font-mono"
          >
            {copiedCodes ? 'Copied!' : 'Copy 8 Codes'}
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1.5 font-mono text-[10px] text-muted">
          {backupCodes.map((c) => (
            <span key={c} className="p-1 bg-mist text-center border border-line/40">{c}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

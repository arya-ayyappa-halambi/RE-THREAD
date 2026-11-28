import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Button } from '@/shared/ui';
import { Copy, Check, Key, ShieldCheck, CheckCircle2 } from 'lucide-react';
import {
  verifyTOTP,
  formatBase32Key,
} from '@/shared/lib/totp';

export interface AuthStepTwoFactorProps {
  email?: string;
  mode?: 'setup' | 'challenge';
  onComplete: () => void;
  onSkip?: () => void;
  onBack?: () => void;
}

export const AuthStepTwoFactor: React.FC<AuthStepTwoFactorProps> = ({
  email,
  mode = 'setup',
  onComplete,
  onSkip,
  onBack,
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Valid RFC 4648 Base32 Secret Key (A-Z, 2-7) for Google Authenticator / Authy / Apple Passwords
  const base32Secret = 'RT2F7742KORABLR7';
  const formattedKey = formatBase32Key(base32Secret);
  const userEmail = email || 'member@re-thread.in';

  // Standard Google Authenticator / Authy Key URI Format (RFC 6238)
  const otpauthUri = `otpauth://totp/RE-Thread:${encodeURIComponent(userEmail)}?secret=${base32Secret}&issuer=RE-Thread&algorithm=SHA1&digits=6&period=30`;

  const backupCodes = [
    '4910-8201', '3912-7492', '8204-1029', '5519-3820',
    '7192-4910', '1920-5829', '6620-1928', '3819-5029',
  ];

  // 1. Generate crisp offline SVG/DataURL QR Code on mount
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(otpauthUri, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 240,
      color: {
        dark: '#111111',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('Local QR Code generation failed:', err);
      });

    return () => {
      active = false;
    };
  }, [otpauthUri]);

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

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = code.trim();
    if (clean.length < 6) {
      setError('Please enter a 6-digit code.');
      return;
    }

    setVerifying(true);
    setError('');

    try {
      // Validate against live TOTP algorithm (RFC 6238) or backup codes
      const result = await verifyTOTP(base32Secret, clean, backupCodes);
      if (result.valid) {
        setVerified(true);
        setTimeout(() => {
          onComplete();
        }, 500);
      } else {
        setError('Invalid verification code. Please check your authenticator app and enter the current 6-digit code.');
      }
    } catch {
      setError('Verification failed. Try again.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-6 text-left" data-testid="auth-twofactor-step">
      <div>
        <span className="text-[10px] font-mono uppercase tracking-widest text-muted">
          {mode === 'challenge' ? 'Security Verification' : 'Step 2 of 3'}
        </span>
        <h3 className="text-base font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-ink" /> Two-Factor Authentication
        </h3>
        <p className="text-xs text-muted mt-1">
          {mode === 'challenge' ? (
            <>
              Enter the 6-digit authentication code from <strong>Google Authenticator</strong> or <strong>Authy</strong> to sign in to <strong className="text-ink">{userEmail}</strong>.
            </>
          ) : (
            <>
              Scan the QR code with <strong>Google Authenticator</strong>, <strong>Authy</strong>, or <strong>Apple Passwords</strong> to link your authenticator app.
            </>
          )}
        </p>
      </div>

      {mode === 'setup' && (
        <>
          {/* App Compatibility Badges */}
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-muted">
            <span className="text-ink font-medium">Compatible with:</span>
            <span className="px-2 py-0.5 border border-line bg-paper text-ink">Google Authenticator</span>
            <span className="px-2 py-0.5 border border-line bg-paper text-ink">Twilio Authy</span>
            <span className="px-2 py-0.5 border border-line bg-paper text-ink">Apple Passwords</span>
            <span className="px-2 py-0.5 border border-line bg-paper text-ink">Microsoft Authenticator</span>
          </div>

          {/* QR Code & Key Container */}
          <div className="border border-line bg-paper p-4 flex flex-col sm:flex-row gap-5 items-center sm:items-start">
            {/* Left: Real QR Code */}
            <div className="flex-shrink-0 bg-paper p-2 border border-line shadow-sm">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="2FA QR Code"
                  className="w-36 h-36 sm:w-40 sm:h-40 block"
                  data-testid="auth-2fa-qr"
                />
              ) : (
                <div className="w-36 h-36 sm:w-40 sm:h-40 bg-mist flex items-center justify-center font-mono text-xs text-muted">
                  Generating QR...
                </div>
              )}
            </div>

            {/* Right: Manual Key & Account Metadata */}
            <div className="flex-1 space-y-3 w-full">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted font-medium flex items-center gap-1">
                    <Key className="w-3 h-3" /> Manual Setup Key (Base32)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    data-testid="copy-key-btn"
                    className="text-[10px] text-ink font-mono hover:underline flex items-center gap-1"
                  >
                    {copiedKey ? (
                      <>
                        <Check className="w-3 h-3 text-ok" />
                        <span className="text-ok">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Key</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="relative">
                  <code className="block bg-paper border border-line px-3 py-1.5 font-mono text-xs text-ink select-all font-semibold tracking-widest text-center sm:text-left">
                    {formattedKey}
                  </code>
                </div>
              </div>

              <div className="text-[11px] text-muted space-y-1">
                <p>
                  Account: <strong className="text-ink">{userEmail}</strong>
                </p>
                <p>
                  Issuer: <strong className="text-ink">RE-Thread</strong>
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {mode === 'challenge' && (
        <div className="p-4 border border-line bg-mist/20 flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-ink flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-ink" /> Authenticator Verification
            </p>
            <p className="text-[11px] text-muted">
              Check Google Authenticator or Authy on your registered device.
            </p>
          </div>
        </div>
      )}

      {/* Verification Form */}
      <form onSubmit={handleVerify} className="space-y-4">
        <div>
          <label className="block text-xs uppercase tracking-wider font-medium text-ink mb-1.5">
            Enter 6-Digit Authenticator Code *
          </label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={code}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setCode(val);
                if (error) setError('');
              }}
              placeholder="000000"
              autoFocus
              className="w-full tracking-[0.4em] font-mono text-lg text-center px-4 py-2.5 border border-line bg-paper text-ink focus:outline-none focus:border-ink transition-colors font-medium"
              data-testid="auth-2fa-input"
            />
          </div>
          <p className="text-[11px] text-muted mt-1.5">
            {mode === 'challenge'
              ? 'Enter the 6-digit dynamic code shown in Google Authenticator or Authy.'
              : 'Enter the 6-digit code currently displayed in your authenticator app to complete setup.'}
          </p>
        </div>

        {error && (
          <p className="text-xs text-danger font-medium bg-red-50/70 border border-red-200 p-2" data-testid="auth-2fa-error">
            {error}
          </p>
        )}

        {verified && (
          <div className="flex items-center gap-2 text-ok text-xs font-medium p-2 bg-green-50/70 border border-green-200">
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {mode === 'challenge' ? 'Security code verified! Signing in...' : 'Two-factor authentication verified successfully!'}
            </span>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            type="submit"
            variant="primary"
            size="md"
            className="flex-1 uppercase tracking-wider text-xs"
            disabled={code.length !== 6 || verifying || verified}
            isLoading={verifying}
            data-testid="auth-2fa-verify-btn"
          >
            {verified
              ? 'Verified!'
              : mode === 'challenge'
              ? 'Verify & Sign In'
              : 'Confirm & Enable 2FA'}
          </Button>

          {mode === 'setup' && onSkip && (
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onSkip}
              className="uppercase tracking-wider text-xs"
              data-testid="auth-2fa-skip-btn"
            >
              Skip for Now
            </Button>
          )}

          {mode === 'challenge' && onBack && (
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onBack}
              className="uppercase tracking-wider text-xs"
            >
              Back
            </Button>
          )}
        </div>
      </form>

      {/* Backup Codes Section */}
      {mode === 'setup' && (
        <div className="pt-2 border-t border-line space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted font-medium flex items-center gap-1.5">
              <Key className="w-3 h-3 text-ink" /> One-Time Backup Codes
            </span>
            <button
              type="button"
              onClick={handleCopyBackup}
              data-testid="copy-backup-btn"
              className="text-[10px] text-ink font-mono hover:underline flex items-center gap-1"
            >
              {copiedCodes ? (
                <>
                  <Check className="w-3 h-3 text-ok" />
                  <span className="text-ok">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy 8 Codes</span>
                </>
              )}
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] text-muted">
            {backupCodes.map((c) => (
              <span key={c} className="p-1.5 border border-line/70 bg-mist/50 text-center select-all">
                {c}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

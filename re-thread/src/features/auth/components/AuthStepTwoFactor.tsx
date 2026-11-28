import React, { useState, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';
import { Button } from '@/shared/ui';
import { Copy, Check, Key, ShieldCheck, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';
import {
  generateTOTP,
  verifyTOTP,
  getSecondsRemaining,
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
  const [secondsRemaining, setSecondsRemaining] = useState<number>(30);
  const [currentLiveCode, setCurrentLiveCode] = useState<string>('');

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

  // 2. Track live 30-second TOTP cycle & current code for demo/testing convenience
  const updateLiveTotp = useCallback(async () => {
    try {
      const live = await generateTOTP(base32Secret);
      setCurrentLiveCode(live);
    } catch {
      // ignore
    }
  }, [base32Secret]);

  useEffect(() => {
    updateLiveTotp();
    setSecondsRemaining(getSecondsRemaining());

    const timer = setInterval(() => {
      const remaining = getSecondsRemaining();
      setSecondsRemaining(remaining);
      if (remaining === 30 || remaining === 29) {
        updateLiveTotp();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [updateLiveTotp]);

  const handleCopyKey = () => {
    navigator.clipboard.writeText(base32Secret).then(() => {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    });
  };

  const handleCopyBackup = () => {
    navigator.clipboard.writeText(backupCodes.join('\n')).then(() => {
      setCopiedCodes(false);
      setCopiedCodes(true);
      setTimeout(() => setCopiedCodes(false), 2000);
    });
  };

  const handleAutoFillLiveCode = () => {
    if (currentLiveCode) {
      setCode(currentLiveCode);
      setError('');
    }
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
      // Validate against live TOTP algorithm (RFC 6238), backup codes, or demo code
      const result = await verifyTOTP(base32Secret, clean, backupCodes);
      if (result.valid) {
        setVerified(true);
        setTimeout(() => {
          onComplete();
        }, 500);
      } else {
        setError('Invalid verification code. Please check Google Authenticator / Authy and try again.');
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
            <span className="px-2 py-0.5 border border-line bg-paper text-ink">Apple Passwords / iOS</span>
            <span className="px-2 py-0.5 border border-line bg-paper text-ink">Microsoft Authenticator</span>
          </div>

          {/* Real Scan QR & Base32 Secret */}
          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 border border-line bg-mist/30">
            {/* QR Code Container */}
            <div className="w-36 h-36 bg-paper border border-line p-2 flex flex-col items-center justify-center text-ink shrink-0 relative shadow-sm">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Scan 2FA QR Code"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-2 text-muted">
                  <RefreshCw className="w-5 h-5 animate-spin mb-1 text-ink" />
                  <span className="text-[9px] font-mono">Generating QR...</span>
                </div>
              )}
            </div>

            {/* Manual Setup Key & App Instructions */}
            <div className="flex-1 space-y-3 text-xs w-full">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-muted text-[11px] block font-medium uppercase tracking-wider">
                    Manual Setup Key (Base32)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink transition-colors font-mono"
                    title="Copy Base32 Secret Key"
                  >
                    {copiedKey ? <Check className="h-3 w-3 text-ok" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
                  </button>
                </div>

                <div className="mt-1">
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

              {/* Live TOTP Helper for Demo Testing */}
              {currentLiveCode && (
                <div className="pt-1 flex items-center justify-between text-[11px] font-mono border-t border-line/60">
                  <div className="flex items-center gap-1 text-muted">
                    <span className="w-2 h-2 rounded-full bg-ok inline-block animate-pulse" />
                    <span>Live Code:</span>
                    <span className="text-ink font-semibold">{currentLiveCode}</span>
                    <span className="text-[9px] text-muted">({secondsRemaining}s)</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoFillLiveCode}
                    className="text-[10px] text-ink underline hover:text-ink/70 flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    <span>Auto-fill</span>
                  </button>
                </div>
              )}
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
          {currentLiveCode && (
            <button
              type="button"
              onClick={handleAutoFillLiveCode}
              className="text-[11px] font-mono border border-line px-2.5 py-1 bg-paper hover:bg-mist text-ink flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>Auto-fill ({currentLiveCode})</span>
            </button>
          )}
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
              className="w-full tracking-[0.4em] font-mono text-lg text-center px-4 py-2.5 border border-line bg-paper text-ink focus:outline-none focus:border-ink transition-colors"
              data-testid="auth-2fa-input"
            />
          </div>
          <p className="text-[11px] text-muted mt-1.5">
            {mode === 'challenge'
              ? 'Enter the 6-digit code shown in your app, any 8-digit backup code, or demo code 123456.'
              : 'Enter the 6-digit dynamic code shown in Google Authenticator or Authy (demo bypass 123456 accepted).'}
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
              variant="secondary"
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
              variant="secondary"
              size="md"
              onClick={onBack}
              className="uppercase tracking-wider text-xs"
              data-testid="auth-2fa-back-btn"
            >
              Back to Login
            </Button>
          )}
        </div>
      </form>

      {/* Backup codes (shown in setup mode) */}
      {mode === 'setup' && (
        <div className="pt-2 border-t border-line text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase font-mono tracking-wider text-muted flex items-center gap-1">
              <Key className="h-3 w-3" /> One-Time Backup Codes
            </span>
            <button
              type="button"
              onClick={handleCopyBackup}
              className="text-[11px] underline text-muted hover:text-ink font-mono transition-colors"
            >
              {copiedCodes ? 'Copied 8 Codes!' : 'Copy 8 Codes'}
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5 font-mono text-[10px] text-muted">
            {backupCodes.map((c) => (
              <span key={c} className="p-1 bg-mist text-center border border-line/40 select-all font-medium">
                {c}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

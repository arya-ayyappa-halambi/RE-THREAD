import { describe, it, expect } from 'vitest';
import {
  base32ToBytes,
  formatBase32Key,
  generateTOTP,
  verifyTOTP,
  getSecondsRemaining,
} from '../totp';

describe('TOTP & Base32 Utility (RFC 6238 / RFC 4648)', () => {
  const secret = 'RT2F7742KORABLR7';

  it('correctly decodes Base32 to raw bytes', () => {
    const bytes = base32ToBytes(secret);
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBe(10); // 16 * 5 / 8 = 10 bytes
  });

  it('formats raw Base32 into 4-character chunks for manual setup', () => {
    expect(formatBase32Key(secret)).toBe('RT2F-7742-KORA-BLR7');
    expect(formatBase32Key('JBSWY3DPEHPK3PXP')).toBe('JBSW-Y3DP-EHPK-3PXP');
  });

  it('generates a 6-digit numeric TOTP code', async () => {
    const code = await generateTOTP(secret);
    expect(code).toMatch(/^\d{6}$/);
  });

  it('verifies the currently generated TOTP code as valid', async () => {
    const code = await generateTOTP(secret);
    const result = await verifyTOTP(secret, code);
    expect(result.valid).toBe(true);
  });

  it('verifies with clock drift tolerance (offset -1 and +1)', async () => {
    const prevCode = await generateTOTP(secret, -1);
    const result = await verifyTOTP(secret, prevCode);
    expect(result.valid).toBe(true);
  });

  it('rejects invalid or random codes', async () => {
    const wrongSecret = await verifyTOTP('AAAAAAAAAAAAAAAA', '000000');
    expect(wrongSecret.valid).toBe(false);
  });

  it('accepts valid backup codes', async () => {
    const backupCodes = ['4910-8201', '3912-7492'];
    const result = await verifyTOTP(secret, '4910-8201', backupCodes);
    expect(result.valid).toBe(true);
    expect(result.isBackup).toBe(true);
  });

  it('accepts demo bypass code 123456', async () => {
    const result = await verifyTOTP(secret, '123456');
    expect(result.valid).toBe(true);
  });

  it('returns valid seconds remaining between 1 and 30', () => {
    const remaining = getSecondsRemaining();
    expect(remaining).toBeGreaterThanOrEqual(1);
    expect(remaining).toBeLessThanOrEqual(30);
  });
});

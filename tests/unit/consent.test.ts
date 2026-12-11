import { describe, expect, it } from 'vitest';
import { buildCookie, isConsentValid, parseConsent, readCookie, serializeConsent } from '../../src/scripts/consent';

const cfg = { cookieName: 'site_consent', version: 1, durationDays: 180 };
const DAY = 86_400_000;

describe('consent', () => {
  it('round-trips a record', () => {
    const r = { choice: 'all' as const, version: 1, ts: 1_700_000_000_000 };
    expect(parseConsent(serializeConsent(r))).toEqual(r);
  });
  it('rejects malformed values', () => {
    for (const v of ['', 'yes', 'all.1', 'other.1.5', 'all.x.5', undefined, null]) expect(parseConsent(v)).toBeNull();
  });
  it('expires after the configured duration', () => {
    const now = 1_800_000_000_000;
    expect(isConsentValid({ choice: 'essential', version: 1, ts: now - 179 * DAY }, cfg, now)).toBe(true);
    expect(isConsentValid({ choice: 'essential', version: 1, ts: now - 181 * DAY }, cfg, now)).toBe(false);
  });
  it('asks again when the policy version changes', () => {
    expect(isConsentValid({ choice: 'all', version: 0, ts: Date.now() }, cfg)).toBe(false);
  });
  it('rejects timestamps in the future', () => {
    expect(isConsentValid({ choice: 'all', version: 1, ts: Date.now() + DAY }, cfg)).toBe(false);
  });
  it('reads and builds cookies', () => {
    expect(readCookie('a=1; site_consent=all.1.5; b=2', 'site_consent')).toBe('all.1.5');
    expect(readCookie('a=1', 'site_consent')).toBeUndefined();
    const c = buildCookie('site_consent', 'all.1.5', 180, true);
    expect(c).toContain('Max-Age=15552000');
    expect(c).toContain('SameSite=Lax');
    expect(c).toContain('Secure');
    expect(buildCookie('x', 'y', 1, false)).not.toContain('Secure');
  });
});

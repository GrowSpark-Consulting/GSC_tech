/**
 * Cookie consent storage [R: original offers "Only essentials" / "I agree"; analytics denied by default].
 * Stored as a first-party cookie so a server or edge function could read it later.
 * Pure helpers are exported for unit tests; browser helpers touch document.cookie.
 */

export type ConsentChoice = 'essential' | 'all';

export interface ConsentRecord {
  choice: ConsentChoice;
  version: number;
  /** Unix ms when the choice was made. */
  ts: number;
}

export interface ConsentConfig {
  cookieName: string;
  version: number;
  durationDays: number;
}

export const CONSENT_EVENT = 'consent:change';

export function serializeConsent(r: ConsentRecord): string {
  return `${r.choice}.${r.version}.${r.ts}`;
}

export function parseConsent(raw: string | undefined | null): ConsentRecord | null {
  if (!raw) return null;
  const m = /^(essential|all)\.(\d+)\.(\d+)$/.exec(raw);
  if (!m) return null;
  return { choice: m[1] as ConsentChoice, version: Number(m[2]), ts: Number(m[3]) };
}

/** A record counts only for the current policy version and within the duration. */
export function isConsentValid(r: ConsentRecord | null, cfg: ConsentConfig, now = Date.now()): boolean {
  if (!r || r.version !== cfg.version) return false;
  return now - r.ts < cfg.durationDays * 86_400_000 && r.ts <= now;
}

export function readCookie(cookieString: string, name: string): string | undefined {
  for (const part of cookieString.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return undefined;
}

export function buildCookie(name: string, value: string, days: number, secure: boolean): string {
  const maxAge = Math.round(days * 86_400);
  return `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure ? '; Secure' : ''}`;
}

/* ---------- browser helpers ---------- */

export function getConsent(cfg: ConsentConfig): ConsentRecord | null {
  const r = parseConsent(readCookie(document.cookie, cfg.cookieName));
  return isConsentValid(r, cfg) ? r : null;
}

export function setConsent(choice: ConsentChoice, cfg: ConsentConfig): ConsentRecord {
  const record: ConsentRecord = { choice, version: cfg.version, ts: Date.now() };
  document.cookie = buildCookie(
    cfg.cookieName,
    serializeConsent(record),
    cfg.durationDays,
    location.protocol === 'https:',
  );
  window.dispatchEvent(new CustomEvent<ConsentRecord>(CONSENT_EVENT, { detail: record }));
  return record;
}

/** True only when the visitor accepted all cookies. Analytics (Phase 10) must check this. */
export function analyticsAllowed(cfg: ConsentConfig): boolean {
  return getConsent(cfg)?.choice === 'all';
}

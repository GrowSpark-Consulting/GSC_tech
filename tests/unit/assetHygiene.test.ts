import { describe, expect, it } from 'vitest';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * Acceptance criterion 4 (implementation-roadmap.md): no proprietary asset from the original site
 * may enter this repository. Name patterns come from the research inventory (assets.md §1–§5).
 */
const FORBIDDEN = [
  /^obviously-(regular|medium|semibold|bold)\.(woff2?|ttf|otf)$/i,
  /^(waves-loop|bottom|fish-[12]|jelly-[12])\.(mp4|webm)$/i,
  /^img_grain\.png$/i,
  /^img_menu_hover(_waves)?\.svg$/i,
  /^img_odoo_(horizontal|vertical)/i,
  /^img_services_(green|purple)_shape/i,
  /^img_(arrow_down|collapse_plus|collapse_minus|time|clock|arrow_twirl|arrow_curved|green_check|thumbs-up)\.svg$/i,
  /^img_social_(behance|dribbble|instagram|youtube)/i,
  /^img_(client|testimonial)_/i,
  /^img_(odoo_web_design_team|team_office_[12]|photography_pack_[123])/i,
  /^img_(logo_marceline|logo_smd|mockup_hozi)/i,
  /^img_(doc_how_to|doc_tutorial|oxp|odoo-wireframes-18|scaffold|logo_odoo)/i,
  /^owl\.video\.play\.png$/i,
];
/** Secrets and environment files must never be committed. */
const SECRETS = [/^\.env(\..+)?$/, /\.(pem|key|jks|keystore|p12)$/i];
const ALLOWED = [/^\.env\.example$/];

const SKIP = new Set(['node_modules', '.git', 'dist', '.astro', 'test-results', 'playwright-report', '__out__']);
const ROOT = join(__dirname, '..', '..');

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

describe('asset hygiene', () => {
  const files = walk(ROOT).map((p) => ({ rel: relative(ROOT, p), name: p.split(/[\\/]/).pop()! }));

  it('contains no file named like an original proprietary asset', () => {
    const hits = files.filter((f) => FORBIDDEN.some((re) => re.test(f.name))).map((f) => f.rel);
    expect(hits).toEqual([]);
  });

  it('contains no environment or key files', () => {
    const hits = files
      .filter((f) => SECRETS.some((re) => re.test(f.name)) && !ALLOWED.some((re) => re.test(f.name)))
      .map((f) => f.rel);
    expect(hits).toEqual([]);
  });

  it('does not include the reverse-engineering research', () => {
    const hits = files.filter((f) => /(^|[\\/])(screenshots|raw)[\\/]/.test(f.rel)).map((f) => f.rel);
    expect(hits).toEqual([]);
  });
});

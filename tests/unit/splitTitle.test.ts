import { describe, expect, it, beforeEach } from 'vitest';
import { splitTitle } from '../../src/scripts/splitTitle';

const make = (html: string): HTMLElement => {
  document.body.innerHTML = `<h2 data-reveal="title">${html}</h2>`;
  return document.querySelector('h2')!;
};

describe('splitTitle', () => {
  beforeEach(() => (document.body.innerHTML = ''));

  it('creates one span per character, grouped in word spans', () => {
    const h = make('Hello world');
    const units = splitTitle(h);
    expect(units.map((u) => u.textContent).join('')).toBe('Helloworld');
    expect(h.querySelectorAll('.split-word')).toHaveLength(2);
    expect(h.textContent).toBe('Hello world');
  });

  it('merges a "." into the preceding character', () => {
    const units = splitTitle(make('Done.'));
    expect(units.map((u) => u.textContent)).toEqual(['D', 'o', 'n', 'e.']);
  });

  it('keeps stroke wrappers and splits inside them', () => {
    const h = make('Our <span class="text-stroke">process</span>');
    const units = splitTitle(h);
    const stroke = h.querySelector('.text-stroke')!;
    expect(stroke).not.toBeNull();
    expect(stroke.querySelectorAll('.split-char')).toHaveLength(7);
    expect(units).toHaveLength(10);
  });

  it('keeps highlight spans whole as a single unit', () => {
    const h = make('Good <span data-highlight>hands<svg></svg></span>');
    const units = splitTitle(h);
    const hl = h.querySelector('[data-highlight]')!;
    expect(units).toContain(hl);
    expect(hl.querySelector('.split-char')).toBeNull();
    expect(hl.querySelector('svg')).not.toBeNull();
  });

  it('preserves the accessible name and hides the fragments', () => {
    const h = make('  Letter   <span class="text-stroke">reveal</span> demo ');
    splitTitle(h);
    expect(h.getAttribute('aria-label')).toBe('Letter reveal demo');
    for (const child of Array.from(h.children)) expect(child.getAttribute('aria-hidden')).toBe('true');
  });

  it('is idempotent', () => {
    const h = make('Twice');
    const a = splitTitle(h);
    const b = splitTitle(h);
    expect(b).toHaveLength(a.length);
    expect(h.querySelectorAll('.split-char')).toHaveLength(5);
  });
});

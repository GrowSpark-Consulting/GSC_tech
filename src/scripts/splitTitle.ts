/**
 * Split a heading into per-character spans grouped by word, so a title can reveal letter by letter.
 * Behaviour follows the original's TypographyAnimationTitles (interactions.md §2.1):
 *  - one span per character, inside `white-space:nowrap` word spans;
 *  - a "." is merged into the preceding character;
 *  - elements inside the heading (e.g. `.text-stroke`) keep their wrapper and are split inside;
 *  - `[data-highlight]` elements are kept whole and animated as one unit.
 * Accessibility [D]: the heading gets an aria-label with its text, and the spans are aria-hidden.
 * Returns the units to animate, in reading order. Calling it twice is a no-op that returns the same units.
 */
export function splitTitle(el: HTMLElement): HTMLElement[] {
  if (el.dataset.split === 'true') {
    return Array.from(el.querySelectorAll<HTMLElement>('.split-char, .split-unit'));
  }
  const doc = el.ownerDocument;
  const label = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  const units: HTMLElement[] = [];

  const splitText = (text: string): DocumentFragment => {
    const frag = doc.createDocumentFragment();
    // Keep whitespace runs as plain text nodes so line breaking still works between words.
    for (const part of text.split(/(\s+)/)) {
      if (part === '') continue;
      if (/^\s+$/.test(part)) {
        frag.appendChild(doc.createTextNode(' '));
        continue;
      }
      const word = doc.createElement('span');
      word.className = 'split-word';
      const chars = Array.from(part);
      for (let i = 0; i < chars.length; i++) {
        let ch = chars[i];
        // Merge following "." characters into this one.
        while (chars[i + 1] === '.' && ch !== '.') ch += chars[++i];
        const span = doc.createElement('span');
        span.className = 'split-char';
        span.textContent = ch;
        word.appendChild(span);
        units.push(span);
      }
      frag.appendChild(word);
    }
    return frag;
  };

  const walk = (node: Node): void => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3 /* text */) {
        const text = child.textContent ?? '';
        if (text.length) node.replaceChild(splitText(text), child);
      } else if (child.nodeType === 1 /* element */) {
        const elChild = child as HTMLElement;
        if (elChild.hasAttribute('data-highlight')) {
          elChild.classList.add('split-unit');
          elChild.style.display = 'inline-block';
          units.push(elChild);
        } else if (elChild.tagName !== 'BR' && elChild.tagName !== 'svg') {
          walk(elChild);
        }
      }
    }
  };

  walk(el);
  if (label && !el.hasAttribute('aria-label')) el.setAttribute('aria-label', label);
  for (const child of Array.from(el.children)) child.setAttribute('aria-hidden', 'true');
  el.dataset.split = 'true';
  return units;
}

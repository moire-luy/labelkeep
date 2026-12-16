// Labelkeep · Korean and English art captions
(function () {
  'use strict';

  // Allow typographic spaces, but never join across a deliberate line break.
  const gap = '[ \\t\\u00a0\\u2000-\\u200a\\u202f\\u3000]*';
  const decimal = '\\d{1,7}(?:\\.\\d{1,6})?';
  const side = `${gap}[×x]${gap}${decimal}`;
  const size = `${decimal}(?:${side}){1,2}${gap}(?:mm|cm|m|㎜|㎝)`;

  // Bound the numeric pieces so a malformed run of digits stays cheap to scan.
  const amount = '(?:\\d{1,3}(?:,\\d{3}){1,5}|\\d{1,18})';
  const figure = `${amount}(?:\\.\\d{1,4})?`;
  const block = (unit) => `(?:${figure}${gap}${unit}${gap})?`;
  const korean = `(?=\\d)${block('조')}${block('억')}${block('만')}(?:${amount}${gap})?원`;
  const prefixed = `(?:KRW|₩)${gap}(?:${korean}|${amount})`;
  const price = `(?:${prefixed}|${korean})`;

  // A bare fraction is ambiguous, especially with dates and inventory codes.
  const count = '0{0,3}[1-9]\\d{0,5}';
  const edition = `(?:Ed(?:ition)?\\.?|에디션|판화)${gap}${count}${gap}/${gap}${count}`;

  // Avoid partial matches inside identifiers, decimals and malformed amounts.
  const start = '(?<![\\p{L}\\p{N}_₩])(?<!\\d[.,/])';
  const end = '(?![\\p{L}\\p{N}_]|[.,/]\\d)';
  const units = new RegExp(
    `${start}(?:(?<size>${size})|(?<price>${price})|(?<edition>${edition}))${end}`,
    'giu',
  );

  function split(text) {
    if (typeof text !== 'string') throw new TypeError('Expected a string');
    const parts = [];
    let offset = 0;
    for (const match of text.matchAll(units)) {
      if (match.index > offset) {
        parts.push({ type: 'text', value: text.slice(offset, match.index) });
      }
      const type = match.groups.size ? 'size' : match.groups.price ? 'price' : 'edition';
      parts.push({ type, value: match[0] });
      offset = match.index + match[0].length;
    }
    if (offset < text.length) parts.push({ type: 'text', value: text.slice(offset) });
    return parts;
  }

  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function html(text) {
    return split(text)
      .map(({ type, value }) => {
        const escaped = value.replace(/[&<>"']/g, (char) => entities[char]);
        return type === 'text' ? escaped : `<span class="lk-${type}">${escaped}</span>`;
      })
      .join('');
  }

  const api = Object.freeze({ split, html });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.Labelkeep = api;
})();

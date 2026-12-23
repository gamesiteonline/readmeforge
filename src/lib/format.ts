/**
 * Formatting helpers for the generated README.
 *
 * Rules for the output:
 * - No CSS, no scripts, no class or style attributes.
 * - Links are limited to http(s) and mailto.
 * - Every HTML <img> has non-empty alt text and loading="lazy".
 * - User text is escaped so it cannot break a table, heading or tag.
 */

export function collapse(value: unknown): string {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Inline Markdown text: keeps the source readable, but stops formatting. */
export function mdInline(value: unknown): string {
  let text = collapse(value);
  if (!text) return '';
  text = text.replace(/[\\`*_[\]~|]/g, '\\$&');
  // Angle brackets become entities, so user text can never form an HTML tag.
  text = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  text = text.replace(/^(\s*)([#+-])(?=\s|$)/, '$1\\$2');
  text = text.replace(/^(\s*\d+)\.(?=\s)/, '$1\\.');
  return text;
}

/** URL-safe, readable text for a markdown link. */
export function mdHref(url: string): string {
  return url.replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/\s/g, '%20');
}

export function normalizeHttpUrl(raw: unknown, options: { xHandle?: boolean } = {}): string {
  const value = collapse(raw);
  if (!value) return '';
  if (options.xHandle && /^@[A-Za-z0-9_]{1,15}$/.test(value)) {
    return `https://x.com/${value.slice(1)}`;
  }
  if (/\s/.test(value)) return '';
  let candidate = value;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) {
    candidate = `https://${candidate}`;
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    if (!parsed.hostname || !parsed.hostname.includes('.')) return '';
    return candidate;
  } catch {
    return '';
  }
}

export function normalizeEmail(raw: unknown): string {
  const value = collapse(raw).replace(/^mailto:/i, '');
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value)) return '';
  return value;
}

export function normalizeUsername(raw: unknown): string {
  let value = collapse(raw);
  value = value.replace(/^https?:\/\/(?:www\.)?github\.com\//i, '');
  value = value.replace(/^@/, '').replace(/\/+$/, '');
  if (value.includes('/')) value = value.split('/')[0];
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(value)) return '';
  return value;
}

export function clampProgress(value: unknown): number | undefined {
  if (value === '' || value === null || value === undefined) return undefined;
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return undefined;
  return Math.min(100, Math.max(0, Math.round(number)));
}

export function progressBar(percent: number, cells = 10, filledChar = '█', emptyChar = '░'): string {
  const safe = Math.min(100, Math.max(0, percent));
  const filled = Math.round((safe / 100) * cells);
  return filledChar.repeat(filled) + emptyChar.repeat(cells - filled);
}

export function shieldsEscape(value: unknown): string {
  const prepared = collapse(value)
    .replace(/-/g, '--')
    .replace(/_/g, '__')
    .replace(/ /g, '_');
  return encodeURIComponent(prepared).replace(
    /[!'()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function cleanColor(color: string): string {
  return color.replace(/^#/, '').replace(/[^0-9a-zA-Z]/g, '');
}

export interface BadgeOptions {
  label?: string;
  message?: string;
  color: string;
  labelColor?: string;
  logo?: string;
  logoColor?: string;
  style?: 'for-the-badge' | 'flat-square' | 'flat' | 'plastic' | 'social';
}

export function badgeUrl({
  label,
  message,
  color,
  labelColor,
  logo,
  logoColor,
  style = 'for-the-badge',
}: BadgeOptions): string {
  const hasLabel = collapse(label) !== '';
  const safeMessage = collapse(message) || ' ';
  const path = hasLabel
    ? `${shieldsEscape(label)}-${shieldsEscape(safeMessage)}-${cleanColor(color)}`
    : `${shieldsEscape(safeMessage)}-${cleanColor(color)}`;

  const params = new URLSearchParams();
  params.set('style', style);
  if (labelColor) params.set('labelColor', cleanColor(labelColor));
  if (logo) {
    params.set('logo', logo);
    params.set('logoColor', cleanColor(logoColor ?? 'white'));
  }
  return `https://img.shields.io/badge/${path}?${params.toString()}`;
}

export interface ImgOptions {
  src: string;
  alt: string;
  width?: string;
  height?: string;
}

export function imgTag({ src, alt, width, height }: ImgOptions): string {
  const safeAlt = collapse(alt) || 'README image';
  const widthAttr = width ? ` width="${escapeHtml(width)}"` : '';
  const heightAttr = height ? ` height="${escapeHtml(height)}"` : '';
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(safeAlt)}"${widthAttr}${heightAttr} loading="lazy" />`;
}

export function imgLink(href: string, image: ImgOptions): string {
  return `<a href="${escapeHtml(href)}">${imgTag(image)}</a>`;
}

export function link(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}">${mdInline(label)}</a>`;
}

/** Build a URL with encoded query parameters. Spaces become %20, not +. */
export function withQuery(base: string, params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    search.set(key, String(value));
  }
  const query = search.toString().replace(/\+/g, '%20');
  return query ? `${base}?${query}` : base;
}

export interface TypingOptions {
  font?: string;
  weight?: number;
  size?: number;
  color: string;
  background?: string;
  width?: number;
  height?: number;
  duration?: number;
  pause?: number;
  lines: string[];
}

export function typingUrl({
  font = 'JetBrains Mono',
  weight = 700,
  size = 22,
  color,
  background,
  width = 600,
  height,
  duration = 2400,
  pause = 700,
  lines,
}: TypingOptions): string {
  return withQuery('https://readme-typing-svg.demolab.com', {
    font,
    weight,
    size,
    duration,
    pause,
    color: cleanColor(color),
    background: background ? cleanColor(background) : undefined,
    center: 'true',
    vCenter: 'true',
    width,
    height,
    lines: lines.map(collapse).filter(Boolean).join(';'),
  }).replace(/%20/g, '+');
}

/** Fenced code block with a fence long enough to survive backticks in the text. */
export function codeBlock(content: string, language = 'text'): string {
  const text = content.replace(/\r\n?/g, '\n').replace(/\s+$/, '');
  const runs = text.match(/`+/g) ?? [];
  const longest = runs.reduce((max, run) => Math.max(max, run.length), 0);
  const fence = '`'.repeat(Math.max(3, longest + 1));
  return `${fence}${language}\n${text}\n${fence}`;
}

export function uniqueStrings(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const clean = collapse(value);
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }
  return result;
}

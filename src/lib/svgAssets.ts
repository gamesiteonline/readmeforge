import type { Profile } from './types';
import { collapse } from './format';
import { getView, type ProfileView } from './view';
import { SYSTEM_BY_ID, type SystemThemeSpec, type ThemeFont } from './themes/system';

export type AssetKind = 'banner' | 'about' | 'projects' | 'stack' | 'connect';

export const ASSET_KINDS: AssetKind[] = ['banner', 'about', 'projects', 'stack', 'connect'];

export interface ThemeAsset {
  filename: string;
  title: string;
  svg: string;
}

/** System font stacks only. The SVG files must render on github.com without web fonts. */
const SYSTEM_FONTS: Record<ThemeFont, string> = {
  sans: 'Arial, Helvetica, sans-serif',
  serif: "Georgia, 'Times New Roman', serif",
  mono: "'Courier New', Courier, monospace",
  display: "Impact, 'Arial Black', sans-serif",
};

const CARD_TITLES: Record<Exclude<AssetKind, 'banner'>, string> = {
  about: 'ABOUT',
  projects: 'SELECTED WORK',
  stack: 'STACK',
  connect: 'CONNECT',
};

const CARD_HEIGHTS: Record<Exclude<AssetKind, 'banner'>, number> = {
  about: 420,
  projects: 530,
  stack: 470,
  connect: 430,
};

function xml(value: unknown): string {
  return String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,'�')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function clip(value: unknown, max: number): string {
  const clean = collapse(value);
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

function wrap(value: unknown, maxChars: number, maxLines: number): string[] {
  const words = collapse(value).split(' ').filter(Boolean).map(w=>clip(w,maxChars));
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    if (!line) {
      line = word;
    } else if ((line + ' ' + word).length <= maxChars) {
      line += ' ' + word;
    } else {
      lines.push(line);
      line = word;
    }
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length > maxLines) lines.length = maxLines;
  const used = lines.join(' ').length;
  if (used < collapse(value).length && lines.length) {
    lines[lines.length - 1] = clip(`${lines[lines.length - 1]}…`, maxChars);
  }
  return lines;
}

export function assetFileName(themeId: string, kind: AssetKind): string {
  return `${themeId}-${kind}.svg`;
}

export function assetUrl(view: ProfileView, themeId: string, kind: AssetKind): string {
  return `${view.assetBase}${assetFileName(themeId, kind)}`;
}

function contentX(spec: SystemThemeSpec): number {
  if (spec.family === 'timeline') return 140;
  if (spec.family === 'noir') return 96;
  return 84;
}

function sprockets(width: number, y: number, color: string): string {
  let out = '';
  for (let x = 14; x < width - 30; x += 52) {
    out += `<rect x="${x}" y="${y}" width="26" height="10" rx="2" fill="${color}" opacity=".42"/>`;
  }
  return out;
}

function frame(spec: SystemThemeSpec, width: number, height: number): string {
  const p = spec.pack;
  const base = `<rect width="${width}" height="${height}" fill="${p.bg}"/>`;
  switch (spec.family) {
    case 'blueprint':
      return `${base}
<defs>
  <pattern id="bp-grid" width="40" height="40" patternUnits="userSpaceOnUse">
    <path d="M40 0H0V40" fill="none" stroke="${p.border}" stroke-width="1" opacity=".55"/>
  </pattern>
</defs>
<rect width="${width}" height="${height}" fill="url(#bp-grid)"/>
<rect x="22" y="22" width="${width - 44}" height="${height - 44}" fill="none" stroke="${p.ink}" stroke-width="1.5" opacity=".6"/>
<path d="M22 52V22H52M${width - 52} 22H${width - 22}V52M${width - 22} ${height - 52}V${height - 22}H${width - 52}M52 ${height - 22}H22V${height - 52}" fill="none" stroke="${p.accent}" stroke-width="3"/>`;
    case 'pixel':
      return `${base}
<rect x="42" y="42" width="${width - 84}" height="${height - 84}" fill="${p.panel}"/>
<rect x="42" y="42" width="${width - 84}" height="${height - 84}" fill="none" stroke="${p.ink}" stroke-width="4"/>
<rect x="16" y="16" width="26" height="26" fill="${p.accent}"/>
<rect x="${width - 42}" y="16" width="26" height="26" fill="${p.accent2}"/>
<rect x="16" y="${height - 42}" width="26" height="26" fill="${p.accent2}"/>
<rect x="${width - 42}" y="${height - 42}" width="26" height="26" fill="${p.accent}"/>
<rect x="${width - 160}" y="16" width="90" height="12" fill="${p.accent}"/>
<rect x="60" y="${height - 28}" width="120" height="8" fill="${p.accent2}"/>`;
    case 'noir':
      return `${base}
${sprockets(width, 8, p.muted)}
${sprockets(width, height - 18, p.muted)}
<rect x="22" y="22" width="${width - 44}" height="${height - 44}" fill="none" stroke="${p.ink}" stroke-width="3"/>
<rect x="34" y="34" width="${width - 68}" height="${height - 68}" fill="none" stroke="${p.border}" stroke-width="1"/>
<rect x="${width - 190}" y="48" width="110" height="3" fill="${p.accent}" opacity=".5"/>`;
    case 'solar':
      return `${base}
<circle cx="${width - 120}" cy="10" r="190" fill="${p.accent}" opacity=".15"/>
<circle cx="${width - 120}" cy="10" r="130" fill="none" stroke="${p.accent}" stroke-width="2" opacity=".3"/>
<circle cx="${width - 120}" cy="10" r="80" fill="none" stroke="${p.accent2}" stroke-width="2" opacity=".35"/>
<rect x="26" y="26" width="${width - 52}" height="${height - 52}" rx="26" fill="${p.panel}" stroke="${p.border}" stroke-width="2"/>
<path d="M40 ${height - 54}C150 ${height - 120} 260 ${height - 36} 390 ${height - 58}" fill="none" stroke="${p.accent}" stroke-width="3" opacity=".35"/>`;
    case 'neubrutal':
      return `${base}
<rect x="46" y="46" width="${width - 68}" height="${height - 68}" rx="30" fill="${p.border}"/>
<rect x="22" y="22" width="${width - 68}" height="${height - 68}" rx="30" fill="${p.panel}" stroke="${p.border}" stroke-width="8"/>
<rect x="${width - 210}" y="42" width="120" height="58" rx="18" fill="${p.accent}" stroke="${p.border}" stroke-width="6"/>
<rect x="${width - 78}" y="52" width="44" height="44" rx="12" fill="${p.accent2}" stroke="${p.border}" stroke-width="6"/>`;
    case 'split':
      return `${base}
<rect x="0" y="0" width="${Math.round(width * 0.38)}" height="${height}" fill="${p.panel}"/>
<rect x="${Math.round(width * 0.38)}" y="0" width="8" height="${height}" fill="${p.accent}"/>
<rect x="${Math.round(width * 0.38) + 8}" y="0" width="${Math.round(width * 0.12)}" height="${height}" fill="${p.accent2}" opacity=".22"/>
<rect x="22" y="22" width="${width - 44}" height="${height - 44}" fill="none" stroke="${p.border}" stroke-width="2"/>`;
    case 'timeline': {
      let rail = `<rect x="92" y="60" width="5" height="${height - 120}" fill="${p.border}"/>`;
      for (let y = 92; y < height - 40; y += 78) {
        rail += `<circle cx="94" cy="${y}" r="12" fill="${p.accent}" stroke="${p.panel}" stroke-width="5"/>`;
      }
      return `${base}
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="22" fill="${p.panel}" stroke="${p.border}" stroke-width="2"/>
${rail}`;
    }
    case 'mosaic':
      return `${base}
<rect x="0" y="0" width="${Math.round(width * 0.3)}" height="${height}" fill="${p.accent}" opacity=".85"/>
<rect x="${Math.round(width * 0.3)}" y="0" width="${Math.round(width * 0.18)}" height="${height}" fill="${p.accent2}" opacity=".65"/>
<rect x="${Math.round(width * 0.48)}" y="0" width="${width}" height="${height}" fill="${p.panel}" opacity=".96"/>
<rect x="22" y="22" width="${width - 44}" height="${height - 44}" rx="24" fill="${p.panel}" stroke="${p.border}" stroke-width="2"/>`;
    case 'zine':
      return `${base}
<rect x="14" y="14" width="${width - 28}" height="${height - 28}" fill="none" stroke="${p.ink}" stroke-width="5"/>
<g transform="rotate(-4 110 40)"><rect x="44" y="24" width="190" height="34" fill="${p.accent}"/></g>
<g transform="rotate(3 ${width - 110} 40)"><rect x="${width - 230}" y="26" width="170" height="30" fill="${p.accent2}"/></g>
<path d="M${width - 280} ${height - 54}L${width - 230} ${height - 82}L${width - 180} ${height - 52}L${width - 130} ${height - 80}L${width - 80} ${height - 50}" fill="none" stroke="${p.accent}" stroke-width="6" opacity=".8"/>`;
    case 'minimal':
      return `${base}
<rect x="0" y="0" width="${width}" height="8" fill="${p.accent}"/>
<line x1="60" y1="${height - 44}" x2="${width - 60}" y2="${height - 44}" stroke="${p.border}" stroke-width="1.5"/>
<circle cx="${width - 78}" cy="${height - 70}" r="8" fill="${p.accent2}"/>`;
    case 'resume':
      return `${base}
<rect x="0" y="0" width="18" height="${height}" fill="${p.accent}"/>
<rect x="46" y="32" width="${width - 92}" height="${height - 64}" fill="${p.panel}" stroke="${p.border}" stroke-width="2"/>
<rect x="64" y="48" width="150" height="10" fill="${p.accent}"/>
<rect x="${width - 210}" y="48" width="130" height="10" fill="${p.accent2}"/>
<line x1="64" y1="${height - 46}" x2="${width - 64}" y2="${height - 46}" stroke="${p.border}" stroke-width="1.5"/>`;
    case 'dashboard':
      return `${base}
<rect x="0" y="0" width="${width}" height="96" fill="${p.panel}"/>
<rect x="0" y="94" width="${width}" height="4" fill="${p.accent}"/>
<rect x="${width - 250}" y="34" width="62" height="36" rx="6" fill="${p.accent}" opacity=".85"/>
<rect x="${width - 174}" y="34" width="62" height="36" rx="6" fill="${p.accent2}" opacity=".85"/>
<rect x="${width - 98}" y="34" width="62" height="36" rx="6" fill="${p.border}"/>
<g stroke="${p.border}" stroke-width="1" opacity=".35"><line x1="0" y1="${Math.round(height / 2)}" x2="${width}" y2="${Math.round(height / 2)}"/><line x1="${Math.round(width / 2)}" y1="96" x2="${Math.round(width / 2)}" y2="${height}"/></g>`;
    case 'magazine':
      return `${base}
<rect x="20" y="20" width="${width - 40}" height="${height - 40}" fill="none" stroke="${p.ink}" stroke-width="4"/>
<rect x="32" y="32" width="${width - 64}" height="${height - 64}" fill="none" stroke="${p.accent}" stroke-width="1.5"/>
<text x="${width - 56}" y="${height - 46}" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="16" letter-spacing="3" fill="${p.muted}">FEATURE</text>
<circle cx="64" cy="${height - 64}" r="14" fill="${p.accent2}"/>`;
    case 'ticket':
      return `${base}
<rect x="26" y="22" width="${width - 52}" height="${height - 44}" rx="18" fill="${p.panel}" stroke="${p.ink}" stroke-width="3"/>
<line x1="${width - 210}" y1="22" x2="${width - 210}" y2="${height - 22}" stroke="${p.ink}" stroke-width="2" stroke-dasharray="8 8"/>
<circle cx="26" cy="${Math.round(height / 2)}" r="14" fill="${p.bg}" stroke="${p.ink}" stroke-width="3"/>
<circle cx="${width - 26}" cy="${Math.round(height / 2)}" r="14" fill="${p.bg}" stroke="${p.ink}" stroke-width="3"/>
<rect x="${width - 178}" y="48" width="74" height="74" rx="10" fill="${p.accent}"/>
<rect x="${width - 178}" y="${height - 116}" width="74" height="10" fill="${p.accent2}"/>`;
    case 'atlas':
      return `${base}
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="${p.border}" stroke-width="2"/>
<g fill="none" stroke="${p.border}" stroke-width="1.5" opacity=".6"><path d="M60 ${height - 50}C190 ${height - 140} 290 ${height - 60} 430 ${height - 130}S760 ${height - 40} 900 ${height - 110}S1080 ${height - 70} 1160 ${height - 120}"/><path d="M60 ${height - 92}C200 ${height - 170} 330 ${height - 110} 470 ${height - 175}S790 ${height - 92} 940 ${height - 160}S1090 ${height - 110} 1160 ${height - 156}"/></g>
<circle cx="${width - 104}" cy="62" r="34" fill="none" stroke="${p.accent}" stroke-width="3"/>
<path d="M${width - 104} 22V102M${width - 144} 62H${width - 64}" stroke="${p.accent}" stroke-width="2"/>
<circle cx="${width - 104}" cy="62" r="4" fill="${p.accent2}"/>`;
    case 'newspaper':
      return `${base}
<rect x="20" y="20" width="${width - 40}" height="${height - 40}" fill="${p.panel}" stroke="${p.ink}" stroke-width="2"/>
<line x1="44" y1="58" x2="${width - 44}" y2="58" stroke="${p.ink}" stroke-width="4"/>
<line x1="44" y1="66" x2="${width - 44}" y2="66" stroke="${p.ink}" stroke-width="1"/>
<g stroke="${p.border}" stroke-width="1" opacity=".55"><line x1="${Math.round(width * 0.34)}" y1="96" x2="${Math.round(width * 0.34)}" y2="${height - 40}"/><line x1="${Math.round(width * 0.67)}" y1="96" x2="${Math.round(width * 0.67)}" y2="${height - 40}"/><line x1="44" y1="${height - 44}" x2="${width - 44}" y2="${height - 44}"/></g>
<rect x="44" y="${height - 70}" width="120" height="8" fill="${p.accent2}"/>`;
    case 'signal':
      return `${base}
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="${p.border}" stroke-width="2"/>
<g fill="none" stroke="${p.accent}" stroke-width="3" opacity=".8"><path d="M${width - 96} 70a46 46 0 0 1 46 46"/><path d="M${width - 96} 46a70 70 0 0 1 70 70"/><path d="M${width - 96} 22a94 94 0 0 1 94 94"/></g>
<circle cx="${width - 96}" cy="116" r="7" fill="${p.accent2}"/>
<g fill="${p.accent2}" opacity=".7"><rect x="56" y="${height - 62}" width="10" height="22"/><rect x="74" y="${height - 78}" width="10" height="38"/><rect x="92" y="${height - 54}" width="10" height="14"/><rect x="110" y="${height - 88}" width="10" height="48"/><rect x="128" y="${height - 68}" width="10" height="28"/></g>
<line x1="180" y1="${height - 40}" x2="${width - 56}" y2="${height - 40}" stroke="${p.border}" stroke-width="2" stroke-dasharray="4 7"/>`;
    case 'arcana':
      return `${base}
<circle cx="${width - 120}" cy="78" r="58" fill="none" stroke="${p.accent}" stroke-width="3"/>
<circle cx="${width - 120}" cy="78" r="42" fill="${p.accent2}" opacity=".22"/>
<g fill="${p.accent2}"><circle cx="${width - 210}" cy="54" r="5"/><circle cx="${width - 46}" cy="112" r="4"/><circle cx="${width - 198}" cy="132" r="3"/></g>
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="20" fill="none" stroke="${p.border}" stroke-width="2"/>
<path d="M60 ${height - 54}L${width - 300} ${height - 54}" stroke="${p.accent}" stroke-width="2" opacity=".5"/>
<rect x="60" y="${height - 72}" width="90" height="10" fill="${p.accent2}"/>`;
    case 'lab':
      return `${base}
<g stroke="${p.border}" stroke-width="1" opacity=".4"><path d="M0 80H${width}M0 160H${width}M0 240H${width}M160 0V${height}M320 0V${height}M480 0V${height}M640 0V${height}M800 0V${height}M960 0V${height}"/></g>
<rect x="26" y="26" width="${width - 52}" height="${height - 52}" rx="16" fill="${p.panel}" stroke="${p.ink}" stroke-width="2"/>
<path d="M${width - 140} 44V96L${width - 172} 148H${width - 108}L${width - 140} 96" fill="${p.accent}" opacity=".75" stroke="${p.ink}" stroke-width="3"/>
<circle cx="${width - 160}" cy="64" r="5" fill="${p.accent2}"/><circle cx="${width - 130}" cy="82" r="4" fill="${p.accent2}"/>`;
    case 'recipe':
      return `${base}
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="28" fill="${p.panel}" stroke="${p.ink}" stroke-width="3"/>
<rect x="${width - 230}" y="24" width="150" height="44" rx="0 0 0 24" fill="${p.accent}" stroke="${p.ink}" stroke-width="3"/>
<g stroke="${p.ink}" stroke-width="4" fill="none"><path d="M${width - 96} 52V92M${width - 106} 92V132M${width - 86} 92V132M${width - 76} 52C${width - 60} 64 ${width - 60} 84 ${width - 76} 96V132"/></g>
<g fill="${p.accent2}"><circle cx="70" cy="${height - 62}" r="10"/><circle cx="100" cy="${height - 62}" r="10"/><circle cx="130" cy="${height - 62}" r="10"/></g>`;
    case 'dojo':
      return `${base}
<circle cx="${width - 126}" cy="${Math.round(height / 2)}" r="74" fill="none" stroke="${p.accent}" stroke-width="10" stroke-dasharray="420 52" transform="rotate(-38 ${width - 126} ${Math.round(height / 2)})" opacity=".85"/>
<rect x="${width - 70}" y="${height - 78}" width="38" height="38" rx="6" fill="${p.accent2}"/>
<path d="M28 ${height - 48}H${width - 280}" stroke="${p.ink}" stroke-width="2" opacity=".45"/>
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="${p.ink}" stroke-width="2" opacity=".35"/>`;
    case 'harbor':
      return `${base}
<g fill="none" stroke="${p.accent}" stroke-width="3" opacity=".55"><path d="M30 ${height - 54}Q100 ${height - 88} 170 ${height - 54}T310 ${height - 54}T450 ${height - 54}"/><path d="M30 ${height - 34}Q100 ${height - 68} 170 ${height - 34}T310 ${height - 34}T450 ${height - 34}" opacity=".5"/></g>
<circle cx="${width - 112}" cy="76" r="46" fill="${p.panel}" stroke="${p.ink}" stroke-width="4"/>
<circle cx="${width - 112}" cy="76" r="30" fill="none" stroke="${p.accent2}" stroke-width="2"/>
<path d="M${width - 112} 46V106M${width - 142} 76H${width - 82}" stroke="${p.accent2}" stroke-width="2"/>
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="${p.border}" stroke-width="2"/>`;
    case 'exhibit':
      return `${base}
<rect x="26" y="26" width="${width - 52}" height="${height - 52}" fill="${p.panel}" stroke="${p.ink}" stroke-width="2"/>
<path d="M${width - 300} 26L${width - 220} ${height - 26}H${width - 80}L${width - 150} 26" fill="${p.accent}" opacity=".12"/>
<rect x="${width - 260}" y="${height - 88}" width="140" height="46" fill="${p.accent2}"/>
<line x1="${width - 240}" y1="${height - 70}" x2="${width - 140}" y2="${height - 70}" stroke="${p.bg}" stroke-width="3"/>
<line x1="${width - 240}" y1="${height - 56}" x2="${width - 170}" y2="${height - 56}" stroke="${p.bg}" stroke-width="3"/>
<rect x="60" y="60" width="84" height="84" fill="none" stroke="${p.ink}" stroke-width="3"/>
<rect x="76" y="76" width="52" height="52" fill="${p.accent}"/>`;
    case 'playbill':
      return `${base}
<path d="M24 0H${Math.round(width * 0.22)}C${Math.round(width * 0.16)} 80 ${Math.round(width * 0.22)} 160 100 ${height}H24Z" fill="${p.accent}" opacity=".75"/>
<path d="M${width - 24} 0H${width - Math.round(width * 0.22)}C${width - Math.round(width * 0.16)} 80 ${width - Math.round(width * 0.22)} 160 ${width - 100} ${height}H${width - 24}Z" fill="${p.accent}" opacity=".75"/>
<path d="M${Math.round(width * 0.36)} 0L${Math.round(width * 0.2)} ${height}H${Math.round(width * 0.8)}L${Math.round(width * 0.64)} 0Z" fill="${p.accent2}" opacity=".1"/>
<rect x="22" y="22" width="${width - 44}" height="${height - 44}" fill="none" stroke="${p.ink}" stroke-width="3"/>
<ellipse cx="${Math.round(width / 2)}" cy="${height - 18}" rx="220" ry="10" fill="${p.accent2}" opacity=".5"/>`;
    case 'training':
      return `${base}
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="18" fill="${p.panel}" stroke="${p.border}" stroke-width="2"/>
<g stroke="${p.ink}" stroke-width="8" stroke-linecap="round"><line x1="${width - 250}" y1="66" x2="${width - 86}" y2="66"/></g>
<g fill="${p.accent}"><rect x="${width - 286}" y="46" width="20" height="40" rx="5"/><rect x="${width - 70}" y="46" width="20" height="40" rx="5"/></g>
<g fill="${p.accent2}"><rect x="60" y="${height - 66}" width="16" height="34"/><rect x="84" y="${height - 86}" width="16" height="54"/><rect x="108" y="${height - 56}" width="16" height="24"/><rect x="132" y="${height - 96}" width="16" height="64"/></g>`;
    case 'library':
      return `${base}
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="${p.ink}" stroke-width="2"/>
<g stroke="${p.ink}" stroke-width="3"><line x1="${width - 260}" y1="${height - 44}" x2="${width - 260}" y2="56"/><line x1="${width - 206}" y1="${height - 44}" x2="${width - 206}" y2="56"/><line x1="${width - 150}" y1="${height - 44}" x2="${width - 150}" y2="56"/><line x1="${width - 94}" y1="${height - 44}" x2="${width - 94}" y2="56"/></g>
<rect x="${width - 252}" y="104" width="38" height="${height - 148}" fill="${p.accent}" opacity=".8"/>
<rect x="${width - 198}" y="80" width="38" height="${height - 124}" fill="${p.accent2}" opacity=".8"/>
<rect x="${width - 142}" y="120" width="38" height="${height - 164}" fill="${p.accent}" opacity=".55"/>
<rect x="60" y="${height - 88}" width="140" height="48" fill="${p.panel}" stroke="${p.ink}" stroke-width="2"/>
<line x1="60" y1="${height - 74}" x2="200" y2="${height - 74}" stroke="${p.accent}" stroke-width="3"/>`;
    case 'arena':
      return `${base}
<rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="16" fill="none" stroke="${p.ink}" stroke-width="3"/>
<path d="M${Math.round(width / 2)} 24V${height - 24}" stroke="${p.accent}" stroke-width="2" opacity=".45"/>
<circle cx="${Math.round(width / 2)}" cy="${Math.round(height / 2)}" r="62" fill="none" stroke="${p.accent}" stroke-width="3" opacity=".55"/>
<rect x="${width - 256}" y="48" width="176" height="66" rx="8" fill="${p.panel}" stroke="${p.ink}" stroke-width="3"/>
<rect x="${width - 238}" y="64" width="44" height="30" rx="4" fill="${p.accent}"/>
<rect x="${width - 182}" y="64" width="44" height="30" rx="4" fill="${p.accent2}"/>
<rect x="${width - 126}" y="64" width="28" height="30" rx="4" fill="${p.border}"/>
<g fill="${p.accent2}"><rect x="70" y="${height - 62}" width="46" height="14" rx="3"/><rect x="126" y="${height - 76}" width="46" height="14" rx="3"/><rect x="182" y="${height - 50}" width="46" height="14" rx="3"/></g>`;
  }
}

/** Six signature covers retain their hand-written Markdown, now with original local art. */
const CLASSIC_ART: Record<string,SystemThemeSpec> = {
  cosmic:{id:'cosmic',name:'Cosmic Void',tag:'Deep-space cinema',blurb:'Cinematic orbit',family:'solar',variant:0,pack:{id:'cosmic-v2',font:'sans',dark:true,bg:'#050911',panel:'#101c2a',ink:'#f3f7ff',accent:'#64ffdb',accent2:'#9674ff',muted:'#a6b9ce',border:'#2c5365'}},
  brutalist:{id:'brutalist',name:'Brutalist',tag:'Ink & concrete',blurb:'Graphic poster',family:'neubrutal',variant:1,pack:{id:'brutal-v2',font:'display',dark:false,bg:'#f4eedf',panel:'#ffe548',ink:'#131313',accent:'#7b401c',accent2:'#006b62',muted:'#4c4b45',border:'#33332e'}},
  terminal:{id:'terminal',name:'Terminal',tag:'Phosphor CRT',blurb:'Live command console',family:'blueprint',variant:2,pack:{id:'terminal-v2',font:'mono',dark:true,bg:'#03150d',panel:'#082b1b',ink:'#dfffea',accent:'#59ff9a',accent2:'#55dce8',muted:'#91c9aa',border:'#274f3b'}},
  editorial:{id:'editorial',name:'Editorial',tag:'Modern print',blurb:'Editorial frontpage',family:'magazine',variant:3,pack:{id:'editorial-v2',font:'serif',dark:false,bg:'#f3e7d5',panel:'#fff9e9',ink:'#1c1a18',accent:'#9a3523',accent2:'#254c7c',muted:'#55493c',border:'#b69b80'}},
  botanical:{id:'botanical',name:'Botanical',tag:'Garden journal',blurb:'Organic calm',family:'atlas',variant:0,pack:{id:'botanical-v2',font:'serif',dark:false,bg:'#e7efe3',panel:'#f8f5e5',ink:'#1c3630',accent:'#36654c',accent2:'#a34b33',muted:'#53665c',border:'#8da393'}},
  neon:{id:'neon',name:'Neon Arcade',tag:'Player one',blurb:'Arcade scorecard',family:'pixel',variant:1,pack:{id:'neon-v2',font:'mono',dark:true,bg:'#10091e',panel:'#211038',ink:'#fff4ff',accent:'#fb6be6',accent2:'#48ebe8',muted:'#c7abd8',border:'#643c80'}},
};
function artSpec(id:string) {return Object.hasOwn(SYSTEM_BY_ID,id)?SYSTEM_BY_ID[id]:Object.hasOwn(CLASSIC_ART,id)?CLASSIC_ART[id]:undefined;}
function motif(spec:SystemThemeSpec):string {
  const p=spec.pack;const family=spec.family;
  const ring = (r:number,fill='none',opacity=.5)=>`<circle cx="160" cy="130" r="${r}" fill="${fill}" stroke="${p.accent}" stroke-width="2" opacity="${opacity}"/>`;
  const dots=Array.from({length:12},(_,i)=>`<circle cx="${(i*47+23)%282+13}" cy="${(i*71+19)%232+14}" r="${i%3+1}" fill="${p.accent2}" opacity=".75"/>`).join('');
  if(family==='arcana')return `<g transform="translate(34 32) rotate(-11 70 100)"><rect width="105" height="190" rx="10" fill="${p.panel}" stroke="${p.accent}" stroke-width="3"/><path d="M15 98L52 32L91 98L52 165Z" fill="${p.accent2}" opacity=".65"/></g><g transform="translate(171 32) rotate(11 50 100)"><rect width="105" height="190" rx="10" fill="${p.panel}" stroke="${p.accent2}" stroke-width="3"/><circle cx="52" cy="90" r="31" fill="none" stroke="${p.accent}" stroke-width="3"/></g><rect x="116" y="21" width="92" height="221" rx="8" fill="${p.bg}" stroke="${p.ink}" stroke-width="2"/><path d="M162 50L180 110L162 190L144 110Z" fill="${p.accent}"/>`;
  if(family==='arena')return `<rect x="15" y="34" width="290" height="190" rx="8" fill="none" stroke="${p.accent}" stroke-width="3"/><path d="M160 34V224M15 91H61V172H15M305 91H259V172H305" fill="none" stroke="${p.accent}" stroke-width="2"/><circle cx="160" cy="129" r="37" fill="none" stroke="${p.accent}" stroke-width="2"/><g fill="${p.accent2}">${[76,132,188,244].map((x,i)=>`<circle cx="${x}" cy="${i%2?92:168}" r="10"/>`).join('')}</g>`;
  if(family==='atlas')return `<g fill="none" stroke="${p.accent}" stroke-width="1.6" opacity=".6">${Array.from({length:7},(_,i)=>`<ellipse cx="165" cy="125" rx="${40+i*18}" ry="${22+i*16}" transform="rotate(-28 165 125)"/>`).join('')}</g><path d="M22 226L76 170L124 182L168 89L246 70L299 20" fill="none" stroke="${p.accent2}" stroke-width="4" stroke-dasharray="8 5"/><circle cx="168" cy="89" r="10" fill="${p.accent2}"/>`;
  if(family==='signal')return `<rect x="14" y="52" width="292" height="156" rx="12" fill="${p.bg}" stroke="${p.border}" stroke-width="2"/><path d="M20 132H60L72 96L90 169L111 56L130 203L150 104L169 153L190 80L210 180L231 119L254 137H305" fill="none" stroke="${p.accent}" stroke-width="4"/><g fill="${p.accent2}"><circle cx="37" cy="71" r="5"/><circle cx="53" cy="71" r="5"/></g>`;
  if(family==='timeline')return `<path d="M30 205H88V153H149V100H211V51H295" stroke="${p.accent}" stroke-width="5" fill="none"/><g fill="${p.accent2}">${[[88,205],[149,153],[211,100],[295,51]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11"/>`).join('')}</g><path d="M30 30V232H305" stroke="${p.border}" stroke-width="2"/>`;
  if(family==='dashboard')return `<rect x="20" y="20" width="280" height="220" rx="12" fill="${p.bg}" stroke="${p.border}" stroke-width="2"/><path d="M45 166V63M45 166H275" fill="none" stroke="${p.border}" stroke-width="2"/>${[45,91,62,124,105,145].map((h,i)=>`<rect x="${62+i*34}" y="${166-h}" width="20" height="${h}" rx="4" fill="${i%2?p.accent:p.accent2}"/>`).join('')}<path d="M50 210H260" stroke="${p.accent}" stroke-width="7" stroke-dasharray="12 10"/>`;
  if(family==='solar')return ring(102,'none',.33)+ring(76,p.accent2,.17)+ring(46,'none',.8)+`<path d="M18 235L294 23M5 130H315M160 6V254" stroke="${p.border}" stroke-width="1" opacity=".75"/><circle cx="210" cy="82" r="12" fill="${p.accent2}"/>`+dots;
  if(['blueprint','dashboard','lab','signal','timeline'].includes(family))return `<g fill="none" stroke="${p.accent}" stroke-width="2"><path d="M8 203H64V147H116V176H164V74H215V111H305"/><rect x="55" y="55" width="210" height="154" rx="12" stroke-dasharray="8 6"/><path d="M55 55L265 209M55 209L265 55" opacity=".2"/></g><g fill="${p.accent2}">${[64,116,164,215].map((x,i)=>`<circle cx="${x}" cy="${[147,176,74,111][i]}" r="7"/>`).join('')}</g>`+dots;
  if(['pixel','neubrutal','zine','mosaic','training'].includes(family))return `<g stroke="${p.ink}" stroke-width="3"><path d="M44 169V38H175V169Z" fill="${p.accent}"/><path d="M115 217V86H246V217Z" fill="${p.accent2}"/><path d="M191 163V28H290V163Z" fill="${p.panel}"/><path d="M28 217H295" stroke-dasharray="4 5"/></g>`;
  if(['minimal','resume','editorial','magazine','newspaper','library','exhibit'].includes(family))return `<rect x="55" y="27" width="210" height="204" rx="1" fill="${p.panel}" stroke="${p.border}" stroke-width="2"/><path d="M78 65H242M78 83H192M78 202H242" stroke="${p.accent}" stroke-width="2"/><rect x="78" y="104" width="68" height="72" fill="${p.accent2}" opacity=".7"/><g stroke="${p.ink}" stroke-width="1.5" opacity=".65">${[108,124,140,156,172].map(y=>`<path d="M160 ${y}H238"/>`).join('')}</g>`;
  if(['noir','playbill','ticket'].includes(family))return `<rect x="38" y="15" width="244" height="230" rx="10" fill="${p.panel}" stroke="${p.accent}" stroke-width="2"/><path d="M77 15L135 245M243 15L185 245" stroke="${p.accent2}" stroke-width="32" opacity=".25"/><path d="M90 130L160 64L230 130L160 196Z" fill="${p.accent}" opacity=".8"/><path d="M142 130H178M160 112V148" stroke="${p.bg}" stroke-width="3"/>`;
  return `<path d="M36 220C54 88 136 34 278 26M36 220C112 172 181 183 278 26" stroke="${p.accent}" stroke-width="3" fill="none"/><g fill="${p.accent2}" opacity=".65">${[0,1,2,3].map(i=>`<ellipse cx="${80+i*48}" cy="${170-i*39}" rx="35" ry="11" transform="rotate(-38 ${80+i*48} ${170-i*39})"/>`).join('')}</g>`+dots;
}
function coverLayout(spec:SystemThemeSpec):'left'|'right'|'center' {
  if(['minimal','resume','split'].includes(spec.family))return 'center';
  return ['magazine','newspaper','library','exhibit','playbill','ticket','recipe','harbor','dojo','arcana'].includes(spec.family)?'left':'right';
}
function coverFrame(spec:SystemThemeSpec,width:number,height:number):string {
 const p=spec.pack; const variation=spec.variant; const side=coverLayout(spec);const artX=side==='left'?35:width-366;
 if(side==='center')return `<rect width="${width}" height="${height}" rx="18" fill="${p.bg}"/><rect x="14" y="14" width="${width-28}" height="${height-28}" rx="12" fill="${p.panel}" stroke="${p.border}" stroke-width="1.5"/><path d="M38 38H196M38 38V116M${width-38} 38H${width-196}M${width-38} 38V116M38 ${height-38}H196M${width-38} ${height-38}H${width-196}" fill="none" stroke="${p.accent}" stroke-width="3"/><g transform="translate(20 105)scale(.45)" opacity=".45">${motif(spec)}</g><g transform="translate(${width-164} 105)scale(.45)" opacity=".45">${motif(spec)}</g>`;

 return `<defs><linearGradient id="forge-grad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.bg}"/><stop offset="1" stop-color="${p.panel}"/></linearGradient><clipPath id="forge-art"><rect x="${artX}" y="20" width="346" height="${height-40}" rx="12"/></clipPath></defs>
 <rect width="${width}" height="${height}" rx="18" fill="url(#forge-grad)"/>
 <rect x="12" y="12" width="${width-24}" height="${height-24}" rx="13" fill="none" stroke="${p.border}" stroke-width="1.5"/>
 <rect x="16" y="20" width="7" height="${height-40}" rx="3" fill="${p.accent}"/>
 <g clip-path="url(#forge-art)"><rect x="${artX}" y="20" width="346" height="${height-40}" rx="12" fill="${p.panel}"/>
 <g transform="translate(${artX+10} 20) scale(.27 .86)" opacity=".45">${frame(spec,1200,320)}</g>
 <g transform="translate(${artX+13} 24) ${variation===1?'rotate(8 160 130)':variation===2?'rotate(-8 160 130)':''}">${motif(spec)}</g></g>
 <line x1="${side==='left'?artX+362:artX-16}" x2="${side==='left'?artX+362:artX-16}" y1="34" y2="${height-34}" stroke="${p.border}" stroke-dasharray="3 7"/>
 <circle cx="${width-45}" cy="${height-42}" r="6" fill="${p.accent2}"/>`;
}
function cardFrame(spec:SystemThemeSpec,w:number,h:number,kind:AssetKind):string {
 const p=spec.pack;const index=ASSET_KINDS.indexOf(kind);
 return `<rect width="${w}" height="${h}" rx="16" fill="${p.bg}"/><rect x="14" y="14" width="${w-28}" height="${h-28}" rx="11" fill="${p.panel}" stroke="${p.border}" stroke-width="1.4"/>
 <rect x="14" y="14" width="8" height="${h-28}" rx="3" fill="${p.accent}"/><g transform="translate(1050 -1) scale(.4)" opacity=".3">${motif(spec)}</g>
 <g transform="translate(${w-110} ${h-42})">${[0,1,2,3,4].map(i=>`<rect x="${i*15}" width="9" height="9" rx="2" fill="${i===index?p.accent:p.border}"/>`).join('')}</g><line x1="45" x2="${w-45}" y1="${h-24}" y2="${h-24}" stroke="${p.border}" opacity=".7"/>`;
}
function bannerContent(view:ProfileView,spec:SystemThemeSpec,_width:number):string {
 const p=spec.pack,font=SYSTEM_FONTS[p.font],side=coverLayout(spec),x=side==='left'?420:side==='center'?600:contentX(spec),anchor=side==='center'?'middle':'start';
 const handle=clip(view.githubUsername||view.username.replace(/^@/,'')||'yourhandle',30);
 const lines=wrap(view.heroTitle||view.name||'GitHub profile',24,2);
 const size=lines.length===1?Math.min(84,Math.max(48,Math.floor((side==='center'?900:side==='left'?700:760-x)/Math.max(1,lines[0].length)*1.26))):51;
 const title=lines.map((l,i)=>`<text text-anchor="${anchor}" x="${x}" y="${139+i*62}" font-family="${font}" font-size="${size}" font-weight="800" fill="${p.ink}">${xml(l)}</text>`).join('');
 const role=clip(view.role||'Developer · Builder',49);
 const sub=clip(view.bio||view.closing||'Build. Learn. Share.',68);
 return `<text text-anchor="${anchor}" x="${x}" y="57" font-family="${SYSTEM_FONTS.mono}" font-size="17" font-weight="700" letter-spacing="2" fill="${p.accent}">PROFILE / @${xml(handle)}</text>${title}
 <text text-anchor="${anchor}" x="${x}" y="${lines.length===2?240:205}" font-family="${font}" font-size="23" font-weight="600" fill="${p.ink}">${xml(role)}</text>
 <text text-anchor="${anchor}" x="${x}" y="${lines.length===2?274:250}" font-family="${SYSTEM_FONTS.sans}" font-size="17" fill="${p.muted}">${xml(sub)}</text>
 <path d="M${side==='center'?x-31:x} 289H${side==='center'?x+31:x+62}" stroke="${p.accent}" stroke-width="4" stroke-linecap="round"/><text text-anchor="${anchor}" x="${side==='center'?x:x+78}" y="${side==='center'?312:296}" font-family="${SYSTEM_FONTS.mono}" font-size="12" font-weight="700" letter-spacing="2" fill="${p.muted}">${xml(spec.name.toUpperCase())}</text>`;
}

function aboutContent(view: ProfileView, spec: SystemThemeSpec, width: number): string {
  const p = spec.pack;
  const font = SYSTEM_FONTS[spec.pack.font];
  const x0 = contentX(spec);
  const maxChars = Math.max(38, Math.floor((width - x0 - 90) / 11.5));
  const bioLines = wrap(view.bio || view.closing || 'Your work, with a front page to match.', maxChars, 2);
  const lines: string[] = [];
  let y = 158;
  if (bioLines.length) {
    for (const line of bioLines) {
      lines.push(`<text x="${x0}" y="${y}" font-family="${font}" font-size="23" fill="${p.ink}">${xml(line)}</text>`);
      y += 33;
    }
  } else {
    y += 6;
  }
  if (view.role) {
    lines.push(`<text x="${x0}" y="${y + 2}" font-family="${font}" font-size="19" font-weight="700" fill="${p.accent}">${xml(clip(view.role, Math.floor(maxChars * 1.2)))}</text>`);
    y += 44;
  } else {
    y += 16;
  }
  const status: Array<[string, string]> = [
    ['NOW', view.now],
    ['NEXT', view.next],
    ['OPEN TO', view.openTo],
  ];
  for (const [label, value] of status) {
    if (!value) continue;
    lines.push(
      `<text x="${x0}" y="${y}" font-family="${font}" font-size="15" font-weight="700" letter-spacing="2" fill="${p.accent}">${label}</text>` +
        `<text x="${x0 + 112}" y="${y}" font-family="${font}" font-size="18" fill="${p.ink}">${xml(clip(value, Math.floor((width - x0 - 210) / 9.5)))}</text>`,
    );
    y += 32;
  }
  if (y < 280) {
    lines.push(`<text x="${x0}" y="${y + 6}" font-family="${font}" font-size="17" fill="${p.muted}">${xml(clip(`${view.displayName} · @${view.githubUsername || 'profile'}`, Math.floor(maxChars * 1.3)))}</text>`);
  }
  return lines.join('\n');
}

function projectsContent(view: ProfileView, spec: SystemThemeSpec, width: number): string {
  const p = spec.pack;
  const font = SYSTEM_FONTS[spec.pack.font];
  const x0 = contentX(spec);
  const lines: string[] = [];
  const projects = view.projects.slice(0, 4);
  if (!projects.length) {
    lines.push(`<text x="${x0}" y="166" font-family="${font}" font-size="22" fill="${p.muted}">No projects yet. Add your work in ReadmeForge.</text>`);
    return lines.join('\n');
  }
  let y = 160;
  projects.forEach((project, index) => {
    const num = String(index + 1).padStart(2, '0');
    lines.push(
      `<text x="${x0}" y="${y}" font-family="${font}" font-size="18" font-weight="800" fill="${p.accent}">${num}</text>` +
        `<text x="${x0 + 48}" y="${y}" font-family="${font}" font-size="21" font-weight="800" fill="${p.ink}">${xml(clip(project.name, 44))}</text>`,
    );
    if (project.progress !== undefined) {
      lines.push(
        `<text x="${width - 88}" y="${y}" text-anchor="end" font-family="${font}" font-size="17" font-weight="700" fill="${p.accent}">${project.progress}%</text>`,
      );
    }
    if (project.description) {
      lines.push(
        `<text x="${x0 + 48}" y="${y + 25}" font-family="${font}" font-size="16" fill="${p.muted}">${xml(clip(project.description, Math.floor((width - x0 - 190) / 8.4)))}</text>`,
      );
    }
    if (project.progress !== undefined) {
      const barW = Math.min(320, Math.max(160, Math.floor(width * 0.26)));
      const fill = Math.round((barW * project.progress) / 100);
      lines.push(
        `<rect x="${x0 + 48}" y="${y + 36}" width="${barW}" height="7" fill="${p.border}" opacity=".7"/>` +
          `<rect x="${x0 + 48}" y="${y + 36}" width="${fill}" height="7" fill="${p.accent}"/>`,
      );
    }
    y += 74;
  });
  if (view.closing) {
    lines.push(
      `<text x="${x0}" y="${Math.min(y + 6, 495)}" font-family="${font}" font-size="17" font-style="italic" fill="${p.muted}">${xml(clip(view.closing, Math.floor((width - x0 - 100) / 9)))}</text>`,
    );
  }
  return lines.join('\n');
}

function readableInk(hex:string):string{
 const c=hex.replace('#','');const rgb=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 const lum=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];return lum>.179?'#111111':'#ffffff';
}
function stackContent(view: ProfileView, spec: SystemThemeSpec, width: number): string {
  const p = spec.pack;
  const font = SYSTEM_FONTS[spec.pack.font];
  const x0 = contentX(spec);
  const skills = view.skills.slice(0, 24);
  const lines: string[] = [];
  if (!skills.length) {
    lines.push(`<text x="${x0}" y="166" font-family="${font}" font-size="22" fill="${p.muted}">No skills yet. Add your stack in ReadmeForge.</text>`);
    return lines.join('\n');
  }
  let x = x0;
  let y = 160;
  let row = 0;
  skills.forEach((skill, index) => {
    const label = clip(skill, 22);
    const fontPx = 15;
    const w = Math.min(250, Math.max(84, 28 + label.length * fontPx * 0.62));
    if (x + w > width - 84 && x > x0) {
      x = x0;
      y += 54;
      row += 1;
    }
    if (row > 4) return;
    const fill = index % 3 === 0 ? p.accent2 : p.accent;
    const textFill = readableInk(fill);
    lines.push(
      `<rect x="${x}" y="${y - 24}" width="${w}" height="38" rx="${spec.family === 'neubrutal' ? 19 : 6}" fill="${fill}"/>` +
        `<text x="${x + w / 2}" y="${y + 1}" text-anchor="middle" font-family="${font}" font-size="${fontPx}" font-weight="700" fill="${textFill}">${xml(label)}</text>`,
    );
    x += w + 12;
  });
  return lines.join('\n');
}

function connectContent(view: ProfileView, spec: SystemThemeSpec, width: number): string {
  const p = spec.pack;
  const font = SYSTEM_FONTS[spec.pack.font];
  const x0 = contentX(spec);
  const rows: Array<[string, string]> = [];
  if (view.email) rows.push(['EMAIL', view.email]);
  if (view.website) rows.push(['WEBSITE', view.website.replace(/^https?:\/\//, '').replace(/\/$/, '')]);
  if (view.github) rows.push(['GITHUB', view.github.replace(/^https?:\/\/(www\.)?github\.com\//, '@')]);
  if (view.x) rows.push(['X', view.x.replace(/^https?:\/\/(www\.)?x\.com\//, '@')]);
  if (view.linkedin) rows.push(['LINKEDIN', view.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\//, '')]);
  if (!rows.length) {
    rows.push(['GITHUB', view.githubUsername ? `@${view.githubUsername}` : 'Add your links in ReadmeForge']);
  }
  const lines: string[] = [];
  let y = 164;
  rows.slice(0, 5).forEach(([label, value]) => {
    lines.push(
      `<rect x="${x0}" y="${y - 15}" width="10" height="10" fill="${p.accent}"/>` +
        `<text x="${x0 + 24}" y="${y}" font-family="${font}" font-size="15" font-weight="700" letter-spacing="2" fill="${p.accent}">${label}</text>` +
        `<text x="${x0 + 150}" y="${y}" font-family="${font}" font-size="19" fill="${p.ink}">${xml(clip(value, Math.floor((width - x0 - 240) / 9)))}</text>`,
    );
    y += 38;
  });
  lines.push(
    `<text x="${x0}" y="${y + 18}" font-family="${font}" font-size="16" fill="${p.muted}">${xml(clip(`README by ${view.displayName}`, 64))}</text>`,
  );
  return lines.join('\n');
}

function buildSvg(kind: AssetKind, view: ProfileView, spec: SystemThemeSpec, width: number): string {
  const p = spec.pack;
  const font = SYSTEM_FONTS[spec.pack.font];
  const height = kind === 'banner' ? 320 : CARD_HEIGHTS[kind];
  const x0 = contentX(spec);
  const label = kind === 'banner'
    ? `${view.displayName} banner`
    : `${view.displayName} ${CARD_TITLES[kind].toLowerCase()} card`;
  let body: string;
  if (kind === 'banner') {
    body = bannerContent(view, spec, width);
  } else {
    const content =
      kind === 'about'
        ? aboutContent(view, spec, width)
        : kind === 'projects'
          ? projectsContent(view, spec, width)
          : kind === 'stack'
            ? stackContent(view, spec, width)
            : connectContent(view, spec, width);
    body =
      `<text x="${x0}" y="96" font-family="${font}" font-size="24" font-weight="800" letter-spacing="4" fill="${p.accent}">${CARD_TITLES[kind]}</text>` +
      `<line x1="${x0}" y1="116" x2="${width - 74}" y2="116" stroke="${p.border}" stroke-width="2"/>` +
      content;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${xml(label)}">${kind==='banner'?coverFrame(spec,width,height):cardFrame(spec,width,height,kind)}${body}</svg>`;
}

/** Just the banner SVG, used for in-app poster previews. */
export function generateThemeBanner(theme: string, profile: Profile): string {
  const spec = artSpec(theme);
  if (!spec) return '';
  return buildSvg('banner', getView(profile), spec, 1200);
}

/** Real, standalone SVG files for the layout themes. One banner and four section cards. */
export function generateThemeAssets(theme: string, profile: Profile): ThemeAsset[] {
  const spec = artSpec(theme);
  if (!spec) return [];
  const view = getView(profile);
  return (SYSTEM_BY_ID[theme]?ASSET_KINDS:['banner'] as AssetKind[]).map((kind) => ({
    filename: assetFileName(spec.id, kind),
    title: kind === 'banner' ? `${spec.name} banner` : `${spec.name} ${CARD_TITLES[kind].toLowerCase()} card`,
    svg: buildSvg(kind, view, spec, 1200),
  }));
}

/** Public, non-personalized ornaments. These are deployed with ReadmeForge itself,
 * so a pasted README needs no files in the destination repository. */
export const HOSTED_ART_BASE = 'https://gamesiteonline.github.io/readmeforge/art/v2.1/';
export const KIT_ART_BASE = './assets/readme/';

export function generateHostedThemeAssets(theme: string): ThemeAsset[] {
  const spec = artSpec(theme);
  if (!spec) return [];
  const p = spec.pack;
  const kinds = SYSTEM_BY_ID[theme] ? ASSET_KINDS : ['banner'] as AssetKind[];
  return kinds.map(kind => {
    const banner = kind === 'banner';
    const w = 1200, h = banner ? 320 : 172;
    const title = banner ? spec.name.toUpperCase() : CARD_TITLES[kind];
    const font = SYSTEM_FONTS[p.font];
    // Keep the color and shape inside the image, not around the Markdown.
    // A clear thick frame survives GitHub light and dark mode and mobile scaling.
    const heavy = spec.family === 'neubrutal';
    const border = heavy ? 8 : 2;
    const margin = banner ? 24 : 16;
    const right = banner ? 860 : 1000;
    const size = banner ? Math.min(78, Math.floor(1210 / Math.max(8,title.length))) : 55;
    const frameSvg = `<rect width="${w}" height="${h}" rx="12" fill="${p.bg}"/>` +
      (heavy ? `<rect x="${margin+13}" y="${margin+13}" width="${w-2*margin-13}" height="${h-2*margin-13}" rx="10" fill="${p.border}"/>` : '') +
      `<rect x="${margin}" y="${margin}" width="${w-2*margin-(heavy?13:0)}" height="${h-2*margin-(heavy?13:0)}" rx="${heavy?10:12}" fill="${heavy?p.bg:p.panel}" stroke="${p.border}" stroke-width="${border}"/>` +
      `<rect x="${margin+15}" y="${margin+15}" width="12" height="${h-2*margin-30-(heavy?13:0)}" fill="${p.accent}"/>` +
      `<g transform="translate(${right} ${banner?28:14}) scale(${banner?.89:.52})">${motif(spec)}</g>`;
    const body = banner
      ? `<text x="78" y="85" font-size="27" font-family="${SYSTEM_FONTS.mono}" font-weight="700" fill="${p.ink}" letter-spacing="4">GITHUB PROFILE</text><text x="78" y="174" font-size="${size}" font-family="${font}" font-weight="800" fill="${p.ink}">${xml(title)}</text><text x="80" y="235" font-size="29" font-family="${SYSTEM_FONTS.sans}" fill="${p.ink}">${xml(spec.tag)}</text><rect x="80" y="263" width="120" height="7" fill="${p.accent}"/><rect x="211" y="263" width="66" height="7" fill="${p.accent2}"/>`
      : `<text x="75" y="108" font-family="${font}" font-size="${size}" font-weight="800" fill="${p.ink}">${xml(title)}</text><rect x="76" y="127" width="74" height="7" fill="${p.accent2}"/>`;
    return {filename:assetFileName(spec.id,kind),title:`${spec.name} — ${title}`,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xml(title)}">${frameSvg}${body}</svg>`};
  });
}

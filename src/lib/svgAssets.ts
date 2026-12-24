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
  about: 360,
  projects: 430,
  stack: 420,
  connect: 360,
};

function xml(value: unknown): string {
  return String(value ?? '')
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
  const words = collapse(value).split(' ').filter(Boolean);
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

function titleSize(text: string): number {
  if (text.length > 26) return 46;
  if (text.length > 18) return 54;
  return 64;
}

function bannerContent(view: ProfileView, spec: SystemThemeSpec, width: number): string {
  const p = spec.pack;
  const font = SYSTEM_FONTS[spec.pack.font];
  const x0 = contentX(spec);
  const handle = view.githubUsername || view.username.replace(/^@/, '') || 'yourhandle';
  const title = clip(view.heroTitle || view.name || 'GitHub profile', 32);
  const role = clip(view.role || 'Developer · Builder', 72);
  const subtitle = clip(view.bio || view.closing || 'Your work, with a front page to match.', 96);
  const maxW = width - x0 - 84;
  return `
<text x="${x0}" y="82" font-family="${font}" font-size="18" font-weight="700" letter-spacing="3" fill="${p.accent}">@${xml(handle)} / README</text>
<text x="${x0}" y="162" font-family="${font}" font-size="${titleSize(title)}" font-weight="800" fill="${p.ink}">${xml(title)}</text>
<text x="${x0}" y="214" font-family="${font}" font-size="25" font-weight="600" fill="${p.ink}" opacity=".86">${xml(role)}</text>
<text x="${x0}" y="262" font-family="${font}" font-size="18" fill="${p.muted}">${xml(subtitle.slice(0, Math.max(24, Math.floor(maxW / 10))))}</text>`;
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
      `<text x="${x0}" y="${y + 6}" font-family="${font}" font-size="17" font-style="italic" fill="${p.muted}">${xml(clip(view.closing, Math.floor((width - x0 - 100) / 9)))}</text>`,
    );
  }
  return lines.join('\n');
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
    const textFill = p.bg;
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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${xml(label)}">${frame(spec, width, height)}${body}</svg>`;
}

/** Just the banner SVG, used for in-app poster previews. */
export function generateThemeBanner(theme: string, profile: Profile): string {
  const spec = SYSTEM_BY_ID[theme];
  if (!spec) return '';
  return buildSvg('banner', getView(profile), spec, 1200);
}

/** Real, standalone SVG files for the layout themes. One banner and four section cards. */
export function generateThemeAssets(theme: string, profile: Profile): ThemeAsset[] {
  const spec = SYSTEM_BY_ID[theme];
  if (!spec) return [];
  const view = getView(profile);
  return ASSET_KINDS.map((kind) => ({
    filename: assetFileName(spec.id, kind),
    title: kind === 'banner' ? `${spec.name} banner` : `${spec.name} ${CARD_TITLES[kind].toLowerCase()} card`,
    svg: buildSvg(kind, view, spec, 1200),
  }));
}

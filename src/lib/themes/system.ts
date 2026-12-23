import type { ThemeMeta } from '../types';

export type LayoutFamily =
  | 'blueprint'
  | 'pixel'
  | 'noir'
  | 'solar'
  | 'neubrutal'
  | 'split'
  | 'timeline'
  | 'mosaic'
  | 'zine'
  | 'minimal'
  | 'resume'
  | 'dashboard'
  | 'magazine'
  | 'ticket'
  | 'atlas'
  | 'newspaper'
  | 'signal';

export const FAMILY_LABELS: Record<string, string> = {
  classic: 'Classic',
  blueprint: 'Blueprint',
  pixel: 'Pixel',
  noir: 'Film Noir',
  solar: 'Solar',
  neubrutal: 'Neubrutalism',
  split: 'Split',
  timeline: 'Timeline',
  mosaic: 'Mosaic',
  zine: 'Zine',
  minimal: 'Minimal',
  resume: 'Resume',
  dashboard: 'Dashboard',
  magazine: 'Magazine',
  ticket: 'Ticket',
  atlas: 'Atlas',
  newspaper: 'Newspaper',
  signal: 'Signal',
};

export const FAMILY_ORDER: string[] = [
  'classic',
  'blueprint',
  'pixel',
  'noir',
  'solar',
  'neubrutal',
  'split',
  'timeline',
  'mosaic',
  'zine',
  'minimal',
  'resume',
  'dashboard',
  'magazine',
  'ticket',
  'atlas',
  'newspaper',
  'signal',
];

export type ThemeFont = 'sans' | 'serif' | 'mono' | 'display';

export interface ThemePalette {
  bg: string;
  panel: string;
  ink: string;
  accent: string;
  accent2: string;
  muted: string;
  border: string;
  dark: boolean;
}

export interface StylePack extends ThemePalette {
  id: string;
  font: ThemeFont;
}

export interface SystemThemeSpec {
  id: string;
  name: string;
  tag: string;
  blurb: string;
  family: LayoutFamily;
  pack: StylePack;
  /** Position inside the family. Each value selects a different document structure. */
  variant: number;
}

function pack(
  id: string,
  font: ThemeFont,
  dark: boolean,
  bg: string,
  panel: string,
  ink: string,
  accent: string,
  accent2: string,
  muted: string,
  border: string,
): StylePack {
  return { id, font, dark, bg, panel, ink, accent, accent2, muted, border };
}

/** Palettes and type styles. Add a pack here, then use it in a theme row below. */
export const STYLE_PACKS: Record<string, StylePack> = {
  'bp-blue': pack('bp-blue', 'mono', true, '#062b52', '#0a3a6b', '#eaf6ff', '#6fd3ff', '#ffd166', '#a9c9e8', '#7fa8cf'),
  'bp-paper': pack('bp-paper', 'mono', false, '#edf2f4', '#ffffff', '#1d2b36', '#0b6e99', '#c84b31', '#5c6b73', '#b8c4ca'),
  'px-forest': pack('px-forest', 'mono', true, '#101c17', '#192e24', '#e8ffe8', '#7dff8a', '#ffd447', '#8fb39c', '#3d6b52'),
  'px-dungeon': pack('px-dungeon', 'mono', true, '#1d1428', '#2b1f3d', '#fff1e6', '#ff9f45', '#ff5d8f', '#b9a7cc', '#5a4278'),
  'px-sunset': pack('px-sunset', 'mono', true, '#1b1035', '#2d1b53', '#fff8e7', '#ffcc33', '#ff5fa2', '#b9a5de', '#5d3d9c'),
  'noir-ink': pack('noir-ink', 'serif', true, '#0d0d0d', '#171717', '#f4efdf', '#f4efdf', '#c9b98f', '#b9b3a3', '#4d4a42'),
  'noir-sepia': pack('noir-sepia', 'serif', false, '#e8dcc3', '#f6eedb', '#2a2118', '#2a2118', '#8a5a2b', '#6b5b45', '#c4b08d'),
  'solar-sunrise': pack('solar-sunrise', 'sans', false, '#fff4dd', '#ffffff', '#3d2a12', '#f26b1d', '#e3a008', '#806b4d', '#f0c98a'),
  'solar-grove': pack('solar-grove', 'sans', false, '#fdf6e3', '#ffffff', '#263b2c', '#2f7d4f', '#f2a516', '#6f7f67', '#d8c79c'),
  'nb-classic': pack('nb-classic', 'display', false, '#ffe600', '#fffdf5', '#0a0a0a', '#ff5c5c', '#3b82f6', '#3a3a3a', '#0a0a0a'),
  'nb-candy': pack('nb-candy', 'display', false, '#ffd6ec', '#fff8fc', '#1b0b24', '#ff4fa3', '#45c2ff', '#6a4b61', '#1b0b24'),
  'nb-mint': pack('nb-mint', 'display', false, '#9ff5d2', '#f6fffb', '#07251c', '#ff7a3d', '#2563eb', '#3a675a', '#07251c'),
  'sp-slate': pack('sp-slate', 'sans', true, '#141a22', '#1d2632', '#f1f5f9', '#b8f26d', '#7dd3fc', '#94a3b8', '#334155'),
  'sp-paper': pack('sp-paper', 'sans', false, '#f5f1e8', '#ffffff', '#1f2937', '#c2410c', '#1d4ed8', '#6b7280', '#d6d0c4'),
  'sp-plum': pack('sp-plum', 'sans', true, '#24132f', '#331b44', '#fbe9ff', '#ffb86b', '#c4a1ff', '#b79ac7', '#5a3a70'),
  'tl-violet': pack('tl-violet', 'sans', true, '#0f172a', '#1b2540', '#f1f5ff', '#9d8cff', '#5eead4', '#94a3b8', '#3b4a72'),
  'tl-amber': pack('tl-amber', 'sans', false, '#faf3e3', '#ffffff', '#3b2a14', '#d97706', '#0f766e', '#85735b', '#e7d7b8'),
  'tl-mono': pack('tl-mono', 'sans', false, '#f8f8f8', '#ffffff', '#111111', '#111111', '#16a34a', '#6b7280', '#d4d4d4'),
  'mo-indigo': pack('mo-indigo', 'sans', true, '#11132a', '#1c2044', '#f4f5ff', '#818cf8', '#fb7185', '#9aa0c7', '#363c74'),
  'mo-clay': pack('mo-clay', 'sans', false, '#f4e8dc', '#fffaf4', '#3d2a1e', '#c65d3b', '#6b8f71', '#8a6f5d', '#dcc7b4'),
  'mo-cream': pack('mo-cream', 'sans', false, '#f6f3ea', '#ffffff', '#171717', '#facc15', '#171717', '#737373', '#d8d4c7'),
  'zn-riot': pack('zn-riot', 'display', false, '#f7f4ec', '#ffffff', '#0b0b0b', '#e11d48', '#2563eb', '#4b4b4b', '#0b0b0b'),
  'zn-acid': pack('zn-acid', 'display', true, '#0a0a0a', '#151515', '#f5f5f5', '#c6ff00', '#ff4fd8', '#a3a3a3', '#3f3f3f'),
  'mn-ink': pack('mn-ink', 'serif', false, '#ffffff', '#fafafa', '#111111', '#0b5fff', '#111111', '#6b7280', '#d1d5db'),
  'mn-sage': pack('mn-sage', 'serif', false, '#f7f6f0', '#ffffff', '#26332a', '#5b7f62', '#b06b4f', '#74816f', '#d9d7cc'),
  'mn-night': pack('mn-night', 'serif', true, '#0d0f11', '#15191d', '#f2f4f3', '#ffb86b', '#f2f4f3', '#94a3a0', '#2b3338'),
  'rs-rust': pack('rs-rust', 'sans', false, '#f7f4ee', '#ffffff', '#1f2933', '#b45309', '#0f766e', '#6b7280', '#ddd6c8'),
  'rs-mono': pack('rs-mono', 'serif', false, '#ffffff', '#f7f7f5', '#111111', '#111111', '#b91c1c', '#6b7280', '#d4d4d4'),
  'rs-slate': pack('rs-slate', 'sans', true, '#0f1720', '#182230', '#eef2f6', '#7dd3fc', '#fbbf24', '#94a3b8', '#2c3a4a'),
  'rs-sage': pack('rs-sage', 'sans', false, '#f3f7f1', '#ffffff', '#1f3326', '#3f7d58', '#c2410c', '#6b7f70', '#cfdccf'),
  'db-navy': pack('db-navy', 'sans', true, '#0a1020', '#121b33', '#eef4ff', '#4ade80', '#60a5fa', '#94a3b8', '#27365c'),
  'db-slate': pack('db-slate', 'mono', true, '#111418', '#1a2028', '#f1f5f9', '#f59e0b', '#38bdf8', '#94a3b8', '#334155'),
  'db-amber': pack('db-amber', 'sans', false, '#fff8e8', '#ffffff', '#2c1c08', '#d97706', '#2563eb', '#7c6a52', '#ecd6ac'),
  'db-mint': pack('db-mint', 'sans', false, '#edfdf7', '#ffffff', '#062a20', '#059669', '#7c3aed', '#587a70', '#b5e3d3'),
  'mg-bloom': pack('mg-bloom', 'serif', false, '#fbf1f4', '#fffafc', '#2b1520', '#be185d', '#0e7490', '#7c5b69', '#eccfda'),
  'mg-night': pack('mg-night', 'serif', true, '#141018', '#1e1824', '#f6eef8', '#f0abfc', '#fbbf24', '#b3a2ba', '#3b2f47'),
  'mg-press': pack('mg-press', 'serif', false, '#f4f4f2', '#ffffff', '#141414', '#c2410c', '#111111', '#6b6b6b', '#d6d6d2'),
  'mg-olive': pack('mg-olive', 'serif', false, '#f6f5e8', '#fffef7', '#26301b', '#657a2c', '#b45309', '#77806a', '#d6d8bd'),
  'tk-night': pack('tk-night', 'sans', true, '#15102b', '#211944', '#faf5ff', '#f472b6', '#fbbf24', '#a79bc7', '#443674'),
  'tk-pass': pack('tk-pass', 'sans', false, '#fdf3e3', '#fffdf8', '#332012', '#dc2626', '#0f766e', '#876f5c', '#ebd3b4'),
  'tk-sky': pack('tk-sky', 'sans', false, '#edf7ff', '#ffffff', '#0f2740', '#0284c7', '#f97316', '#5e7488', '#bfd9ee'),
  'tk-jade': pack('tk-jade', 'sans', true, '#0b211b', '#123128', '#effff8', '#34d399', '#fde047', '#8fb9a8', '#255748'),
  'at-sand': pack('at-sand', 'serif', false, '#f4ead6', '#fffaf0', '#332617', '#a16207', '#0f766e', '#8a765d', '#dcc8a6'),
  'at-night': pack('at-night', 'serif', true, '#0f1a1c', '#18282b', '#f0f7f4', '#5eead4', '#fbbf24', '#93b0aa', '#2c4649'),
  'at-ember': pack('at-ember', 'serif', true, '#201310', '#2e1c16', '#fff1e8', '#fb923c', '#f87171', '#bfa094', '#57362b'),
  'at-moss': pack('at-moss', 'serif', false, '#eef3e4', '#ffffff', '#1f2d17', '#4d7c0f', '#b45309', '#6e7c61', '#cbd7b8'),
  'np-ink': pack('np-ink', 'serif', false, '#f4f1e8', '#fffdf7', '#121212', '#111111', '#9f1239', '#5f5b53', '#d5d0c5'),
  'np-night': pack('np-night', 'serif', true, '#121212', '#1c1c1c', '#f2efe6', '#f2efe6', '#facc15', '#b3afa5', '#3d3b36'),
  'np-wire': pack('np-wire', 'serif', false, '#f7f7f7', '#ffffff', '#0f0f0f', '#1d4ed8', '#b91c1c', '#6b7280', '#d4d4d4'),
  'np-sepia': pack('np-sepia', 'serif', false, '#eadfca', '#f8f0df', '#2c2116', '#7c2d12', '#3f6212', '#766650', '#c9b594'),
  'sg-radio': pack('sg-radio', 'mono', true, '#081c15', '#0f2a21', '#edfff5', '#f43f5e', '#fde047', '#8cb5a6', '#245a46'),
  'sg-tape': pack('sg-tape', 'mono', false, '#f4f0e6', '#fffdf7', '#201a14', '#c2410c', '#1d4ed8', '#7a6c5c', '#d9cdb9'),
  'sg-night': pack('sg-night', 'sans', true, '#0d0f24', '#171b3a', '#eef0ff', '#a78bfa', '#22d3ee', '#9ea3c8', '#333a72'),
  'sg-mint': pack('sg-mint', 'sans', false, '#eefcf6', '#ffffff', '#083329', '#0d9488', '#db2777', '#5a8076', '#b8e3d6'),
};

type Row = [id: string, name: string, family: LayoutFamily, packId: string, tag: string, blurb: string];

const ROWS: Row[] = [
  ['blueprint', 'Blueprint', 'blueprint', 'bp-blue', 'Cyanotype drafting sheet', 'A technical drawing sheet on deep blue: numbered figures, spec tables, grid marks and a measured, mono-type profile.'],
  ['blueprint-light', 'Blueprint Light', 'blueprint', 'bp-paper', 'Drafting paper & ink', 'A daylight drafting sheet with blue ink, red revision marks and clean figure labels for a precise, engineering feel.'],
  ['pixel-quest', 'Pixel Quest', 'pixel', 'px-forest', 'Forest RPG HUD', 'A retro quest screen for your career: player stats, active quests with XP bars, an inventory of skills and high scores.'],
  ['pixel-dungeon', 'Pixel Dungeon', 'pixel', 'px-dungeon', 'Dungeon crawl menu', 'A dark dungeon HUD with orange torches, pink runes and a quest log that turns each project into an adventure.'],
  ['pixel-sunset', 'Pixel Sunset', 'pixel', 'px-sunset', 'Neon handheld at dusk', 'A handheld game menu in dusk purple and gold, with bright status flags, quest cards and an upbeat arcade finish.'],
  ['film-noir', 'Film Noir', 'noir', 'noir-ink', 'Black, cream & shadows', 'A monochrome film script: acts, cases and credits, framed like a classic noir poster with serif type and hard contrast.'],
  ['film-noir-sepia', 'Film Noir Sepia', 'noir', 'noir-sepia', 'Old archive print', 'A warm sepia case file with an archive-document layout, quiet serif type and a vintage film credit roll.'],
  ['solar', 'Solar', 'solar', 'solar-sunrise', 'Sunrise energy', 'A bright, optimistic layout in warm cream and orange, built around sunrise arcs, growth blocks and a clear seasonal plan.'],
  ['solar-grove', 'Solar Grove', 'solar', 'solar-grove', 'Sunlight & leaves', 'A soft green-and-gold solar theme with friendly cards, open spacing and a calm, hopeful way to present your work.'],
  ['neubrutalism', 'Neubrutalism', 'neubrutal', 'nb-classic', 'Thick borders & hard shadows', 'Bold colour blocks, thick black borders, rounded cards and offset shadows drawn as real SVG files you commit with your README.'],
  ['neubrutalism-candy', 'Neubrutalism Candy', 'neubrutal', 'nb-candy', 'Pink, blue & pop', 'A sweeter neo-brutalist pack with candy pink blocks, sky-blue accents and the same chunky ink outlines and offset cards.'],
  ['neubrutalism-mint', 'Neubrutalism Mint', 'neubrutal', 'nb-mint', 'Mint, orange & ink', 'A fresh neo-brutalist pack with mint paper, orange highlights and heavy black card frames for loud, clear sections.'],
  ['split-slate', 'Split Slate', 'split', 'sp-slate', 'Two-column dark console', 'A split layout that divides profile and signal into clear columns, with lime accents and quick-scan work and link blocks.'],
  ['split-paper', 'Split Paper', 'split', 'sp-paper', 'Editorial two-column', 'A clean paper split with rust and cobalt ink, pairing a quiet profile column with a structured work log and link panel.'],
  ['split-plum', 'Split Plum', 'split', 'sp-plum', 'Late-night studio', 'A deep plum split screen with peach highlights, sharp division lines and a compact studio-style profile.'],
  ['milestone', 'Milestone', 'timeline', 'tl-violet', 'Violet roadmap', 'A timeline-first theme that turns your projects and current focus into numbered milestones along a glowing violet rail.'],
  ['roadmap', 'Roadmap', 'timeline', 'tl-amber', 'Amber planning board', 'A warm planning-board timeline with amber markers, teal notes and a clear path from current work to what comes next.'],
  ['timeline-mono', 'Timeline Mono', 'timeline', 'tl-mono', 'Minimal monochrome track', 'A stripped-back monochrome timeline with a single green signal colour and quiet, readable step-by-step milestones.'],
  ['mosaic-indigo', 'Mosaic Indigo', 'mosaic', 'mo-indigo', 'Indigo bento tiles', 'A bento-style mosaic of profile tiles in deep indigo, coral and periwinkle, mixing story, work and numbers in one grid.'],
  ['mosaic-clay', 'Mosaic Clay', 'mosaic', 'mo-clay', 'Clay & sage tiles', 'A warm clay-toned mosaic with sage highlights and rounded tiles that make your profile feel hand-built and earthy.'],
  ['mosaic-cream', 'Mosaic Cream', 'mosaic', 'mo-cream', 'Cream & yellow tiles', 'A light cream mosaic with yellow tiles and black type, giving your sections a crisp, modular gallery layout.'],
  ['zine-riot', 'Zine Riot', 'zine', 'zn-riot', 'Photocopied punk zine', 'A cut-and-paste zine with bold red and blue ink, taped blocks, loud headings and a DIY voice.'],
  ['zine-acid', 'Zine Acid', 'zine', 'zn-acid', 'Black acid print', 'A black-paper zine with acid green and hot pink ink, sharp rules and a loud underground poster energy.'],
  ['minimal-ink', 'Minimal Ink', 'minimal', 'mn-ink', 'Quiet white & blue', 'A calm, almost silent page with serif headings, a single blue accent, generous space and nothing extra.'],
  ['minimal-sage', 'Minimal Sage', 'minimal', 'mn-sage', 'Soft sage journal', 'A gentle journal-like minimal theme in sage and clay, with simple sections and clear typographic rhythm.'],
  ['minimal-night', 'Minimal Night', 'minimal', 'mn-night', 'Dark editorial quiet', 'A dark, quiet editorial page in charcoal and warm grey with one amber accent and simple, focused sections.'],
  ['resume-rust', 'Resume', 'resume', 'rs-rust', 'Classic one-page CV', 'A clean paper resume with a title block, impact table and a calm, recruiter-friendly reading order.'],
  ['resume-mono', 'Resume Mono', 'resume', 'rs-mono', 'Typography-first CV', 'A sharp black-and-white CV that opens on a snapshot table, then lists selected work as numbered proof.'],
  ['resume-slate', 'Resume Slate', 'resume', 'rs-slate', 'Dark career brief', 'A slate-dark career brief with a compact summary, proof list, skills and a clear availability panel.'],
  ['resume-sage', 'Resume Sage', 'resume', 'rs-sage', 'Calm skills dossier', 'A soft sage dossier that leads with a quick profile card and a focused index of work and skills.'],
  ['pulse', 'Pulse', 'dashboard', 'db-navy', 'Live ops board', 'A navy operations board that puts live metrics and status first, then systems, story and stack.'],
  ['pulse-slate', 'Pulse Slate', 'dashboard', 'db-slate', 'Signal scorecard', 'A slate scorecard with builds up front, a status feed and metrics placed like a weekly report.'],
  ['pulse-amber', 'Pulse Amber', 'dashboard', 'db-amber', 'Daylight command deck', 'A bright amber command deck that opens on key signals, live builds and a clean on-deck panel.'],
  ['pulse-mint', 'Pulse Mint', 'dashboard', 'db-mint', 'Personal analytics', 'A mint analytics page that pairs a short story with activity metrics, output and a status feed.'],
  ['cover-story', 'Cover Story', 'magazine', 'mg-bloom', 'Feature magazine', 'A rose-paper magazine cover with a masthead, lead feature, works cited and a tidy contents panel.'],
  ['cover-story-night', 'Cover Story Night', 'magazine', 'mg-night', 'After-hours interview', 'A dark magazine spread built as a Q&A interview, with pull quotes and a works-cited list.'],
  ['cover-story-press', 'Cover Story Press', 'magazine', 'mg-press', 'Print contents page', 'A newsprint contents page with numbered departments, short entries and a clean contributor list.'],
  ['cover-story-olive', 'Cover Story Olive', 'magazine', 'mg-olive', 'Photo essay issue', 'An olive photo-essay issue with plate captions, a curator statement and a quiet colophon.'],
  ['boarding-pass', 'Boarding Pass', 'ticket', 'tk-night', 'Night flight pass', 'A midnight boarding pass with passenger details, an itinerary table and a clear gate panel.'],
  ['backstage-pass', 'Backstage Pass', 'ticket', 'tk-pass', 'All-access credentials', 'A warm paper backstage pass that opens on the lineup, then credentials, access and schedule.'],
  ['festival-pass', 'Festival Pass', 'ticket', 'tk-jade', 'Lineup programme', 'A jade festival pass with a day-by-day programme table, all-access list and gate times.'],
  ['day-pass', 'Day Pass', 'ticket', 'tk-sky', 'Wristband schedule', 'A sky-blue day pass that walks through day one, day two, gates and the all-access list.'],
  ['field-atlas', 'Field Atlas', 'atlas', 'at-sand', 'Expedition field guide', 'A sand-paper field guide with coordinates, specimen cards, a weather panel and a trailhead address.'],
  ['field-atlas-night', 'Field Atlas Night', 'atlas', 'at-night', 'Night expedition log', 'A dark teal expedition log with numbered entries, base camp notes and a packed field kit.'],
  ['field-atlas-ember', 'Field Atlas Ember', 'atlas', 'at-ember', 'Desert route index', 'An ember-dark route index that puts places first, then field notes, routes and a map legend.'],
  ['field-atlas-moss', 'Field Atlas Moss', 'atlas', 'at-moss', 'Map legend notebook', 'A moss-green notebook that opens on a map legend table and follows with routes and field notes.'],
  ['broadsheet', 'Broadsheet', 'newspaper', 'np-ink', 'Front-page feature', 'An ink-and-paper front page with a masthead, dateline, top stories table and classifieds.'],
  ['broadsheet-night', 'Broadsheet Night', 'newspaper', 'np-night', 'Late edition', 'A dark late edition with an urgent masthead, a story index, top stories and a letters panel.'],
  ['broadsheet-wire', 'Broadsheet Wire', 'newspaper', 'np-wire', 'Column and dispatch', 'A crisp wire-service page with an editor column, dispatch list and a compact newsroom box.'],
  ['broadsheet-sepia', 'Broadsheet Sepia', 'newspaper', 'np-sepia', 'Archive broadsheet', 'A sepia archive page with an inside guide, feature stories and a letters to the editor block.'],
  ['signal', 'Signal', 'signal', 'sg-radio', 'Late-night transmission', 'A shortwave radio log with a frequency dial table, now broadcasting, programming and tune-in links.'],
  ['signal-tape', 'Signal Tape', 'signal', 'sg-tape', 'Show playlist log', 'A paper tape playlist that leads with on-air status, spins as a numbered log and a request line.'],
  ['signal-night', 'Signal Night', 'signal', 'sg-night', 'Broadcast schedule', 'An indigo broadcast schedule with a slot table, host notes, signal strength and channels.'],
  ['signal-mint', 'Signal Mint', 'signal', 'sg-mint', 'Field notes on air', 'A mint field log that opens with on-air notes, signal strength, transmissions and channels.'],
];

const familyCounts = new Map<string, number>();

export const SYSTEM_THEMES: SystemThemeSpec[] = ROWS.map(([id, name, family, packId, tag, blurb]) => {
  const variant = familyCounts.get(family) ?? 0;
  familyCounts.set(family, variant + 1);
  return {
    id,
    name,
    family,
    tag,
    blurb,
    variant,
    pack: STYLE_PACKS[packId],
  };
});

export const SYSTEM_BY_ID: Record<string, SystemThemeSpec> = Object.fromEntries(
  SYSTEM_THEMES.map((theme) => [theme.id, theme]),
);

export function systemThemeMeta(spec: SystemThemeSpec): ThemeMeta {
  return {
    id: spec.id,
    name: spec.name,
    tag: spec.tag,
    blurb: spec.blurb,
    palette: [spec.pack.bg, spec.pack.accent, spec.pack.accent2],
  };
}

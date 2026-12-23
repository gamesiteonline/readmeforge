import type { ThemeId, ThemeMeta } from '../types';
import { SYSTEM_THEMES, systemThemeMeta } from './system';

/** The six original hand-built themes. Cosmic Void stays first and default. */
export const CLASSIC_THEMES: ThemeMeta[] = [
  {
    id: 'cosmic',
    name: 'Cosmic Void',
    tag: 'Deep-space cinema',
    blurb:
      'A cinematic voyage through dark space, mint light and violet nebulas. Chapters, telemetry, orbit icons and live GitHub signal.',
    palette: ['#05070d', '#00d4aa', '#7c3aed'],
  },
  {
    id: 'brutalist',
    name: 'Brutalist',
    tag: 'Ink, concrete & acid',
    blurb:
      'Oversized type, hard rules and loud blocks. No soft edges. A profile that walks in like a poster on a concrete wall.',
    palette: ['#ede8db', '#0b0b0b', '#e4ff3d'],
  },
  {
    id: 'terminal',
    name: 'Terminal',
    tag: 'Green phosphor CRT',
    blurb:
      'A live shell session with scanlines, prompts and phosphor glow. Every section reads like a command you just ran.',
    palette: ['#020604', '#00ff66', '#7dff9b'],
  },
  {
    id: 'editorial',
    name: 'Editorial',
    tag: 'Serif magazine issue',
    blurb:
      'A considered print layout with a masthead, hairlines and pull quotes. Your work, set like the cover story it deserves.',
    palette: ['#f3ede1', '#211e1a', '#b24b2f'],
  },
  {
    id: 'botanical',
    name: 'Botanical',
    tag: 'Warm garden journal',
    blurb:
      'Soft paper, sage leaves and terracotta light. A calm, human page that grows your projects like a well-kept garden.',
    palette: ['#f7f2e7', '#55735b', '#c77b5c'],
  },
  {
    id: 'neon',
    name: 'Neon Arcade',
    tag: 'Retro player one',
    blurb:
      'Sunset grids, hot pink glow and arcade headlines. Your projects become quests and your stack becomes power-ups.',
    palette: ['#0b0417', '#ff3fd8', '#25f4ff'],
  },
];

/** Six classic themes plus every layout-family x palette-pack theme. */
export const THEMES: ThemeMeta[] = [
  ...CLASSIC_THEMES,
  ...SYSTEM_THEMES.map(systemThemeMeta),
];

export const THEME_BY_ID: Record<string, ThemeMeta> = Object.fromEntries(
  THEMES.map((theme) => [theme.id, theme]),
);

export const THEME_IDS: ThemeId[] = THEMES.map((theme) => theme.id);

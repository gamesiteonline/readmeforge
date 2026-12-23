import type { Profile, ThemeId } from './types';
import { getView, type ProfileView } from './view';
import { generateCosmic } from './themes/cosmic';
import { generateBrutalist } from './themes/brutalist';
import { generateTerminal } from './themes/terminal';
import { generateEditorial } from './themes/editorial';
import { generateBotanical } from './themes/botanical';
import { generateNeon } from './themes/neon';
import { generateSystemTheme } from './themes/layouts';
import { SYSTEM_BY_ID } from './themes/system';
import { THEME_IDS } from './themes/meta';

const CLASSIC_GENERATORS: Record<string, (view: ProfileView) => string> = {
  cosmic: generateCosmic,
  brutalist: generateBrutalist,
  terminal: generateTerminal,
  editorial: generateEditorial,
  botanical: generateBotanical,
  neon: generateNeon,
};

function generateFor(theme: ThemeId, view: ProfileView): string {
  const system = SYSTEM_BY_ID[theme];
  if (system) return generateSystemTheme(view, system);
  const generator = CLASSIC_GENERATORS[theme] ?? generateCosmic;
  return generator(view);
}

export function generateReadme(theme: ThemeId, profile: Profile): string {
  return generateFor(theme, getView(profile));
}

export function generateAllThemes(profile: Profile): Record<ThemeId, string> {
  const view = getView(profile);
  const result: Record<ThemeId, string> = {};
  for (const id of THEME_IDS) {
    result[id] = generateFor(id, view);
  }
  return result;
}

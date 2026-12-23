import type { Profile, ThemeId } from './types';
import { getView, type ProfileView } from './view';
import { generateCosmic } from './themes/cosmic';
import { generateBrutalist } from './themes/brutalist';
import { generateTerminal } from './themes/terminal';
import { generateEditorial } from './themes/editorial';
import { generateBotanical } from './themes/botanical';
import { generateNeon } from './themes/neon';

const GENERATORS: Record<ThemeId, (view: ProfileView) => string> = {
  cosmic: generateCosmic,
  brutalist: generateBrutalist,
  terminal: generateTerminal,
  editorial: generateEditorial,
  botanical: generateBotanical,
  neon: generateNeon,
};

export function generateReadme(theme: ThemeId, profile: Profile): string {
  return GENERATORS[theme](getView(profile));
}

export function generateAllThemes(profile: Profile): Record<ThemeId, string> {
  const view = getView(profile);
  const result = {} as Record<ThemeId, string>;
  for (const id of Object.keys(GENERATORS) as ThemeId[]) {
    result[id] = GENERATORS[id](view);
  }
  return result;
}

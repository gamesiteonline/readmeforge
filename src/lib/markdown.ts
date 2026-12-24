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
import { imgTag } from './format';
import { assetUrl } from './svgAssets';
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
  const system = Object.hasOwn(SYSTEM_BY_ID,theme)?SYSTEM_BY_ID[theme]:undefined;
  if (system) return generateSystemTheme(view, system);
  const generator = Object.hasOwn(CLASSIC_GENERATORS,theme)?CLASSIC_GENERATORS[theme]:generateCosmic;
  if (['terminal','botanical','neon'].includes(theme)) return generator(view);
  return '<p align="center">' + imgTag({src:assetUrl(view,Object.hasOwn(CLASSIC_GENERATORS,theme)?theme:'cosmic','banner'),alt:view.displayName+' · redesigned profile cover',width:'100%'}) + '</p>\n\n' + generator(view);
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

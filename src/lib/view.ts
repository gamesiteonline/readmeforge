import type { Profile } from './types';
import {
  clampProgress,
  collapse,
  normalizeEmail,
  normalizeHttpUrl,
  normalizeUsername,
  uniqueStrings,
} from './format';

export interface ProjectView {
  name: string;
  description: string;
  link: string;
  progress?: number;
}

export interface ProfileView {
  name: string;
  displayName: string;
  username: string;
  githubUsername: string;
  title: string;
  heroTitle: string;
  role: string;
  bio: string;
  email: string;
  website: string;
  github: string;
  x: string;
  linkedin: string;
  skills: string[];
  projects: ProjectView[];
  now: string;
  next: string;
  openTo: string;
  closing: string;
  gameSiteEnabled: boolean;
  gameSiteUrl: string;
  gameSiteTagline: string;
  isFahad: boolean;
  mailto: string;
  hasLinks: boolean;
  assetBase: string;
}

/** Split a role like "AI Architect · Full-Stack Developer" into typing lines. */
export function roleParts(role: string): string[] {
  return collapse(role)
    .split(/\s*(?:·|•|\||\/|—|–|\s-\s)\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 5);
}

export function getView(profile: Profile): ProfileView {
  const name = collapse(profile.name);
  const username = collapse(profile.username);
  const githubUsername = normalizeUsername(profile.username);
  const title = collapse(profile.title);
  const role = collapse(profile.role);
  const email = normalizeEmail(profile.email);
  const website = normalizeHttpUrl(profile.website);
  const github =
    normalizeHttpUrl(profile.githubUrl) ||
    (githubUsername ? `https://github.com/${githubUsername}` : '');
  const x = normalizeHttpUrl(profile.xUrl, { xHandle: true });
  const linkedin = normalizeHttpUrl(profile.linkedinUrl);
  const gameSiteEnabled = Boolean(profile.gameSiteEnabled);
  const gameSiteUrl = gameSiteEnabled ? normalizeHttpUrl(profile.gameSiteUrl) : '';
  const skills = uniqueStrings(Array.isArray(profile.skills) ? profile.skills : []);

  const projects: ProjectView[] = (Array.isArray(profile.projects) ? profile.projects : [])
    .map((project) => ({
      name: collapse(project.name),
      description: collapse(project.description),
      link: normalizeHttpUrl(project.link),
      progress: clampProgress(project.progress),
    }))
    .filter((project) => project.name !== '');

  const displayName = name || title || (githubUsername ? `@${githubUsername}` : 'GitHub profile');
  const heroTitle = title || name || githubUsername || 'README';
  const isFahad = githubUsername.toLowerCase() === 'gamesiteonline';
  const customAssetBase = normalizeHttpUrl(profile.assetBasePath);
  const assetOwner = githubUsername || 'username';
  const assetBase = customAssetBase
    ? customAssetBase.replace(/\/+$/, '') + '/'
    : `https://raw.githubusercontent.com/${assetOwner}/${assetOwner}/main/assets/readme/`;

  return {
    name,
    displayName,
    username,
    githubUsername,
    title,
    heroTitle,
    role,
    bio: collapse(profile.bio),
    email,
    website,
    github,
    x,
    linkedin,
    skills,
    projects,
    now: collapse(profile.now),
    next: collapse(profile.next),
    openTo: collapse(profile.openTo),
    closing: collapse(profile.closing),
    gameSiteEnabled: Boolean(gameSiteEnabled && gameSiteUrl),
    gameSiteUrl,
    gameSiteTagline: collapse(profile.gameSiteTagline),
    isFahad,
    mailto: email ? `mailto:${email}` : '',
    hasLinks: Boolean(website || github || email || x || linkedin),
    assetBase,
  };
}

/** Typing lines for themes that do not use the live Fahad sequence. */
export function genericTypingLines(view: ProfileView): string[] {
  const parts = roleParts(view.role);
  if (parts.length) return parts;
  return [view.title || view.name || 'Hello, world'];
}

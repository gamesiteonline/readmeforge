export type ThemeId = string;

export interface Project {
  id: string;
  name: string;
  description: string;
  link: string;
  /** Whole percent from 0 to 100. Leave undefined to hide the progress bar. */
  progress?: number;
}

export interface Profile {
  name: string;
  username: string;
  title: string;
  role: string;
  bio: string;
  email: string;
  website: string;
  githubUrl: string;
  xUrl: string;
  linkedinUrl: string;
  skills: string[];
  projects: Project[];
  now: string;
  next: string;
  openTo: string;
  closing: string;
  gameSiteEnabled: boolean;
  gameSiteUrl: string;
  gameSiteTagline: string;
  /** Optional base URL for generated SVG files. Empty means use the default raw GitHub path. */
  assetBasePath?: string;
}

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tag: string;
  blurb: string;
  palette: [string, string, string];
}

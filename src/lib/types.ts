export type ThemeId =
  | 'cosmic'
  | 'brutalist'
  | 'terminal'
  | 'editorial'
  | 'botanical'
  | 'neon';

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
}

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tag: string;
  blurb: string;
  palette: [string, string, string];
}

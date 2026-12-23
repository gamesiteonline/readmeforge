import { collapse, uniqueStrings } from './format';

export type SkillCategory = 'Core' | 'Web' | 'Backend' | 'Data' | 'Cloud' | 'Design' | 'Tools';

export const CATEGORY_ORDER: SkillCategory[] = [
  'Core',
  'Web',
  'Backend',
  'Data',
  'Cloud',
  'Design',
  'Tools',
];

export interface SkillEntry {
  label: string;
  slug: string;
  category: SkillCategory;
}

function normalize(skill: string): string {
  return skill
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[._-]/g, '');
}

type IconDefinition = readonly [slug: string, category: SkillCategory];

/**
 * Common skills supported by skillicons.dev. Unknown skills fall back to a
 * text badge, so a user's list never produces a broken icon.
 */
const SKILL_LIBRARY: Record<string, IconDefinition> = {
  // Languages and markup
  python: ['python', 'Core'],
  typescript: ['typescript', 'Core'],
  ts: ['typescript', 'Core'],
  javascript: ['javascript', 'Core'],
  js: ['javascript', 'Core'],
  java: ['java', 'Core'],
  'c++': ['cpp', 'Core'],
  cpp: ['cpp', 'Core'],
  'c#': ['cs', 'Core'],
  csharp: ['cs', 'Core'],
  c: ['c', 'Core'],
  rust: ['rust', 'Core'],
  go: ['go', 'Core'],
  golang: ['go', 'Core'],
  kotlin: ['kotlin', 'Core'],
  swift: ['swift', 'Core'],
  dart: ['dart', 'Core'],
  php: ['php', 'Core'],
  ruby: ['ruby', 'Core'],
  html: ['html', 'Core'],
  html5: ['html', 'Core'],
  css: ['css', 'Core'],
  css3: ['css', 'Core'],
  bash: ['bash', 'Core'],
  shell: ['bash', 'Core'],
  lua: ['lua', 'Core'],
  r: ['r', 'Core'],
  scala: ['scala', 'Core'],
  elixir: ['elixir', 'Core'],
  haskell: ['haskell', 'Core'],
  zig: ['zig', 'Core'],
  // Web and mobile
  react: ['react', 'Web'],
  reactjs: ['react', 'Web'],
  reactnative: ['react', 'Web'],
  nextjs: ['nextjs', 'Web'],
  next: ['nextjs', 'Web'],
  flutter: ['flutter', 'Web'],
  tailwind: ['tailwind', 'Web'],
  tailwindcss: ['tailwind', 'Web'],
  vue: ['vue', 'Web'],
  vuejs: ['vue', 'Web'],
  svelte: ['svelte', 'Web'],
  angular: ['angular', 'Web'],
  angularjs: ['angular', 'Web'],
  redux: ['redux', 'Web'],
  bootstrap: ['bootstrap', 'Web'],
  sass: ['sass', 'Web'],
  scss: ['sass', 'Web'],
  threejs: ['threejs', 'Web'],
  vite: ['vite', 'Web'],
  vitejs: ['vite', 'Web'],
  electron: ['electron', 'Web'],
  webpack: ['webpack', 'Web'],
  jquery: ['jquery', 'Web'],
  astro: ['astro', 'Web'],
  // Backend and APIs
  nodejs: ['nodejs', 'Backend'],
  node: ['nodejs', 'Backend'],
  django: ['django', 'Backend'],
  fastapi: ['fastapi', 'Backend'],
  laravel: ['laravel', 'Backend'],
  express: ['express', 'Backend'],
  expressjs: ['express', 'Backend'],
  nestjs: ['nestjs', 'Backend'],
  nest: ['nestjs', 'Backend'],
  spring: ['spring', 'Backend'],
  springboot: ['spring', 'Backend'],
  flask: ['flask', 'Backend'],
  rails: ['rails', 'Backend'],
  rubyonrails: ['rails', 'Backend'],
  graphql: ['graphql', 'Backend'],
  prisma: ['prisma', 'Backend'],
  deno: ['deno', 'Backend'],
  // Data
  postgresql: ['postgres', 'Data'],
  postgres: ['postgres', 'Data'],
  mongodb: ['mongodb', 'Data'],
  mongo: ['mongodb', 'Data'],
  supabase: ['supabase', 'Data'],
  mysql: ['mysql', 'Data'],
  redis: ['redis', 'Data'],
  sqlite: ['sqlite', 'Data'],
  firebase: ['firebase', 'Data'],
  kafka: ['kafka', 'Data'],
  elasticsearch: ['elasticsearch', 'Data'],
  // Cloud, platform and operations
  docker: ['docker', 'Cloud'],
  googlecloud: ['gcp', 'Cloud'],
  gcp: ['gcp', 'Cloud'],
  vercel: ['vercel', 'Cloud'],
  aws: ['aws', 'Cloud'],
  amazonwebservices: ['aws', 'Cloud'],
  azure: ['azure', 'Cloud'],
  kubernetes: ['kubernetes', 'Cloud'],
  k8s: ['kubernetes', 'Cloud'],
  nginx: ['nginx', 'Cloud'],
  cloudflare: ['cloudflare', 'Cloud'],
  heroku: ['heroku', 'Cloud'],
  netlify: ['netlify', 'Cloud'],
  linux: ['linux', 'Cloud'],
  terraform: ['terraform', 'Cloud'],
  git: ['git', 'Cloud'],
  github: ['github', 'Cloud'],
  gitlab: ['gitlab', 'Cloud'],
  grafana: ['grafana', 'Cloud'],
  prometheus: ['prometheus', 'Cloud'],
  // Design and craft
  figma: ['figma', 'Design'],
  photoshop: ['ps', 'Design'],
  adobephotoshop: ['ps', 'Design'],
  illustrator: ['ai', 'Design'],
  adobeillustrator: ['ai', 'Design'],
  xd: ['xd', 'Design'],
  adobexd: ['xd', 'Design'],
  blender: ['blender', 'Design'],
  aftereffects: ['ae', 'Design'],
  premierepro: ['pr', 'Design'],
  notion: ['notion', 'Design'],
  obsidian: ['obsidian', 'Design'],
};

export function lookupSkill(skill: string): IconDefinition | null {
  return SKILL_LIBRARY[normalize(skill)] ?? null;
}

export function iconUrl(slugs: string[], theme: 'dark' | 'light' = 'dark'): string {
  return `https://skillicons.dev/icons?i=${slugs.join(',')}&theme=${theme}`;
}

export interface CategorizedSkills {
  known: SkillEntry[];
  unknown: string[];
  groups: Array<{ category: SkillCategory; items: SkillEntry[] }>;
}

export function categorizeSkills(skills: string[]): CategorizedSkills {
  const cleanSkills = uniqueStrings(skills);
  const known: SkillEntry[] = [];
  const unknown: string[] = [];
  const seenSlugs = new Set<string>();

  for (const label of cleanSkills) {
    const definition = lookupSkill(label);
    if (!definition) {
      unknown.push(label);
      continue;
    }
    const [slug, category] = definition;
    if (seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);
    known.push({ label, slug, category });
  }

  const groups: CategorizedSkills['groups'] = [];
  for (const category of CATEGORY_ORDER) {
    const items = known.filter((entry) => entry.category === category);
    if (items.length) groups.push({ category, items });
  }

  return { known, unknown, groups };
}

export function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

/** A clean, readable label for a title attribute or alt text. */
export function joinLabels(entries: Array<{ label: string }>): string {
  return entries.map((entry) => collapse(entry.label)).join(', ');
}

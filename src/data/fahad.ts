import type { Profile } from '../lib/types';

/**
 * Fahad's example profile. It is the starting point on first load and can be
 * restored at any time with "Load Fahad's example".
 */
export const FAHAD_PROFILE: Profile = {
  name: 'Fahad Mohamed',
  username: 'gamesiteonline',
  title: 'FAHAD',
  role: 'AI Architect · Full-Stack Developer',
  bio: 'I turn ideas into scalable, production-ready digital products.',
  email: 'gamesiteonlinetz@gmail.com',
  website: 'https://gamesiteonline1.pythonanywhere.com',
  githubUrl: 'https://github.com/gamesiteonline',
  xUrl: '',
  linkedinUrl: '',
  skills: [
    'Python',
    'TypeScript',
    'JavaScript',
    'Java',
    'C++',
    'React',
    'Next.js',
    'Flutter',
    'Tailwind',
    'Node.js',
    'Django',
    'FastAPI',
    'Laravel',
    'PostgreSQL',
    'MongoDB',
    'Supabase',
    'Docker',
    'Google Cloud',
    'Vercel',
  ],
  projects: [
    {
      id: 'fahad-project-1',
      name: 'Scalable web platforms',
      description: 'Web products built to grow without breaking.',
      link: '',
      progress: 90,
    },
    {
      id: 'fahad-project-2',
      name: 'AI-powered applications',
      description: 'Practical tools that put AI to work.',
      link: '',
      progress: 80,
    },
    {
      id: 'fahad-project-3',
      name: 'Modern full-stack systems',
      description: 'Clean interfaces, strong APIs, and sound architecture.',
      link: '',
      progress: 80,
    },
    {
      id: 'fahad-project-4',
      name: 'Useful real-world software',
      description: 'Software made to solve real problems.',
      link: '',
      progress: 70,
    },
  ],
  now: 'Building scalable web platforms and AI-powered applications',
  next: 'Smarter AI systems and clean cloud architecture',
  openTo: 'Collaboration on useful, real-world products',
  closing: 'Keep building. Keep learning. Keep shipping.',
  gameSiteEnabled: true,
  gameSiteUrl: 'https://gamesiteonline1.pythonanywhere.com',
  gameSiteTagline: 'Games · Technology · Reviews · Updates',
};

export function createFahadProfile(): Profile {
  return {
    ...FAHAD_PROFILE,
    skills: [...FAHAD_PROFILE.skills],
    projects: FAHAD_PROFILE.projects.map((project) => ({ ...project })),
  };
}

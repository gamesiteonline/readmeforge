import { describe, expect, it } from 'vitest';
import { createFahadProfile } from '../data/fahad';
import { generateAllThemes, generateReadme } from './markdown';
import { THEME_IDS } from './themes/meta';
import { SYSTEM_THEMES } from './themes/system';
import type { Profile, ThemeId } from './types';

const FAHAD = createFahadProfile();

function stripCodeFences(markdown: string): string {
  const lines = markdown.split('\n');
  const output: string[] = [];
  let fence: string | null = null;

  for (const line of lines) {
    if (!fence) {
      const open = line.match(/^(`{3,})/);
      if (open) {
        fence = open[1];
        continue;
      }
      output.push(line);
      continue;
    }
    if (line.startsWith(fence) && line.slice(fence.length).trim() === '') {
      fence = null;
    }
  }
  return output.join('\n');
}

function getImgTags(markdown: string): string[] {
  return markdown.match(/<img\b[^>]*>/g) ?? [];
}

function getAttr(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`\\b${name}="([^"]*)"`));
  return match ? match[1] : null;
}

function getLinkedUrls(markdown: string): string[] {
  const urls: string[] = [];
  for (const match of markdown.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
    urls.push(match[1].replace(/&amp;/g, '&'));
  }
  return urls;
}

function expectSafeMarkdown(
  markdown: string,
  theme: ThemeId,
  profileName: string,
  { requireMedia = true }: { requireMedia?: boolean } = {},
) {
  const html = stripCodeFences(markdown);
  expect(markdown.trim().length, `${theme}: ${profileName} output exists`).toBeGreaterThan(0);

  // No CSS, scripts or forbidden tags outside code fences.
  expect(html, `${theme}: style tag`).not.toMatch(/<style\b/i);
  expect(html, `${theme}: script tag`).not.toMatch(/<script\b/i);
  expect(html, `${theme}: forbidden tag`).not.toMatch(
    /<(?:iframe|object|embed|form|link|meta|base|svg)\b/i,
  );

  // No inline styles, classes or event handlers inside real tags.
  const tags = html.match(/<[^>]+>/g) ?? [];
  for (const tag of tags) {
    const bareTag = tag.replace(/"[^"]*"/g, '""');
    expect(bareTag, `${theme}: inline style in ${tag.slice(0, 70)}`).not.toMatch(/\sstyle\s*=/i);
    expect(bareTag, `${theme}: class in ${tag.slice(0, 70)}`).not.toMatch(/\sclass\s*=/i);
    expect(bareTag, `${theme}: event handler in ${tag.slice(0, 70)}`).not.toMatch(/\son[a-z]+\s*=/i);
  }

  // Every image has real alt text and lazy loading.
  const images = getImgTags(html);
  if (requireMedia) expect(images.length, `${theme}: images exist`).toBeGreaterThan(0);
  for (const image of images) {
    const alt = getAttr(image, 'alt');
    expect(alt, `${theme}: alt on ${image.slice(0, 80)}`).toBeTruthy();
    expect(alt?.trim().length, `${theme}: non-empty alt`).toBeGreaterThan(0);
    expect(getAttr(image, 'loading'), `${theme}: lazy loading`).toBe('lazy');
  }

  // Every href/src is http(s) or mailto.
  const urls = getLinkedUrls(html);
  if (requireMedia) expect(urls.length, `${theme}: links exist`).toBeGreaterThan(0);
  for (const url of urls) {
    expect(
      /^(https?:\/\/|mailto:)/i.test(url),
      `${theme}: unsafe url ${url.slice(0, 80)}`,
    ).toBe(true);
  }
}

describe('Fahad example across every theme', () => {
  const outputs = generateAllThemes(FAHAD);

  for (const theme of THEME_IDS) {
    describe(theme, () => {
      const markdown = outputs[theme];

      it('uses only GitHub-safe Markdown and HTML', () => {
        expectSafeMarkdown(markdown, theme, 'Fahad');
      });

      it('includes Fahad’s story, links and projects', () => {
        expect(markdown).toContain('Fahad Mohamed');
        expect(markdown.toLowerCase()).toContain('ai architect');
        expect(markdown).toContain('I turn ideas into scalable, production-ready digital products.');
        expect(markdown).toContain('gamesiteonlinetz@gmail.com');
        expect(markdown).toContain('https://gamesiteonline1.pythonanywhere.com');
        expect(markdown).toContain('https://github.com/gamesiteonline');
        expect(markdown).toContain('Building scalable web platforms and AI-powered applications');
        expect(markdown).toContain('Smarter AI systems and clean cloud architecture');
        expect(markdown).toContain('Collaboration on useful, real-world products');
        expect(markdown).toContain('Keep building. Keep learning. Keep shipping.');

        for (const project of FAHAD.projects) {
          expect(markdown, `${theme}: ${project.name}`).toContain(project.name);
          expect(markdown, `${theme}: ${project.name} progress`).toContain(
            `${project.progress}%`,
          );
        }
      });

      it('shows every skill from the example', () => {
        for (const skill of FAHAD.skills) {
          expect(markdown, `${theme}: ${skill}`).toContain(skill);
        }
      });

      it('links to GitHub stats for the username', () => {
        expect(markdown).toContain('username=gamesiteonline');
        expect(markdown).toContain('gamesiteonline');
      });
    });
  }

  it('makes every theme a genuinely different document', () => {
    const unique = new Set(Object.values(outputs));
    expect(unique.size).toBe(THEME_IDS.length);
    expect(THEME_IDS.length).toBeGreaterThanOrEqual(60);
    expect(outputs.cosmic.length).toBeGreaterThan(3000);
    for (const theme of THEME_IDS) {
      expect(outputs[theme].length, `${theme}: output size`).toBeGreaterThan(1200);
    }
  });
});

describe('family variants', () => {
  it('gives every theme in the same family a different document structure', () => {
    const outputs = generateAllThemes(FAHAD);
    const groups = new Map<string, string[]>();
    for (const spec of SYSTEM_THEMES) {
      const family = groups.get(spec.family) ?? [];
      family.push(spec.id);
      groups.set(spec.family, family);
    }
    expect(groups.size).toBeGreaterThanOrEqual(17);
    for (const [family, ids] of groups) {
      const headingShapes = ids.map((id) =>
        outputs[id]
          .split('\n')
          .filter((line) => /^#{2,3} /.test(line) || line.startsWith('| '))
          .slice(0, 40)
          .join('|'),
      );
      expect(new Set(headingShapes).size, `${family}: distinct structures`).toBe(ids.length);
    }
  });
});

describe('Cosmic Void', () => {
  const cosmic = generateReadme('cosmic', FAHAD);

  it('reproduces the live sections and hero for Fahad', () => {
    expect(cosmic).toContain(
      'https://raw.githubusercontent.com/gamesiteonline/gamesiteonline/main/assets/hero-dark.svg',
    );
    expect(cosmic).toContain(
      'https://raw.githubusercontent.com/gamesiteonline/gamesiteonline/main/assets/hero-light.svg',
    );
    for (const section of [
      'THE VOID',
      'THE NEBULA',
      'MISSION CONTROL',
      'TECH CONSTELLATION',
      'THE OBSERVATORY',
      'THE TIMELINE',
      'LIVE SIGNAL',
      'GAME SITE ONLINE',
    ]) {
      expect(cosmic).toContain(section);
    }
    expect(cosmic).toContain('AI+Architect');
    expect(cosmic).toContain('Always+Shipping');
    expect(cosmic).toContain('lines=AI+Architect%3BDigital+Craftsman%3BFull-Stack+Engineer%3BSystems+Thinker%3BAlways+Shipping');
    expect(cosmic).toContain('Core orbit: Python, TypeScript, React, Next.js, FastAPI, Docker, Google Cloud');
    expect(cosmic).toContain('Figma, Git, GitHub');
    expect(cosmic).toContain('https://github-readme-stats-five-sigma-99.vercel.app/api');
    expect(cosmic).toContain('https://github-readme-streak-stats.herokuapp.com');
    expect(cosmic).toContain('https://github-readme-activity-graph-gold-gamma.vercel.app/graph');
    expect(cosmic).toContain('PLAY_NOW');
    expect(cosmic).toContain('Keep building. Keep learning. Keep shipping.');
  });

  it('does not use Fahad’s custom hero for other usernames', () => {
    const other: Profile = {
      ...createFahadProfile(),
      name: 'Alex Rivera',
      username: 'alexrivera',
      title: 'ALEX',
      role: 'Product Engineer · Open Source Builder',
      githubUrl: 'https://github.com/alexrivera',
      xUrl: '@alexrivera',
      linkedinUrl: 'linkedin.com/in/alexrivera',
      skills: ['Python', 'React', 'Rust', 'Some Custom Tool'],
      gameSiteEnabled: false,
    };
    const markdown = generateReadme('cosmic', other);

    expect(markdown).not.toContain('hero-dark.svg');
    expect(markdown).toContain('capsule-render.vercel.app');
    expect(markdown).toContain('text=Alex%20Rivera');
    expect(markdown).toContain('username=alexrivera');
    expect(markdown).toContain('https://x.com/alexrivera');
    expect(markdown).toContain('https://linkedin.com/in/alexrivera');
    expect(markdown).toContain('Some Custom Tool badge');
    expect(markdown).not.toContain('GAME SITE ONLINE</h2>');
    expect(markdown).not.toContain('PLAY NOW');
    expectSafeMarkdown(markdown, 'cosmic', 'Alex');
  });

  it('handles a profile with missing optional content', () => {
    const empty: Profile = {
      ...createFahadProfile(),
      name: 'Sam',
      username: '',
      title: '',
      role: '',
      bio: '',
      email: '',
      website: '',
      githubUrl: '',
      xUrl: '',
      linkedinUrl: '',
      skills: [],
      projects: [],
      now: '',
      next: '',
      openTo: '',
      closing: '',
      gameSiteEnabled: false,
      gameSiteUrl: '',
      gameSiteTagline: '',
    };
    for (const theme of THEME_IDS) {
      const markdown = generateReadme(theme, empty);
      expect(markdown.length, `${theme}: still has a hero`).toBeGreaterThan(80);
      expectSafeMarkdown(markdown, theme, 'Sam', { requireMedia: false });
      expect(markdown).not.toContain('undefined');
      expect(markdown).not.toContain('NaN');
    }
  });
});

describe('user content cannot break the output', () => {
  const hostile: Profile = {
    ...createFahadProfile(),
    name: '<script>alert("name")</script>',
    username: 'evil--user',
    title: '<img src=x onerror=alert(1)>',
    role: 'A | B *C* [D](https://evil.example) _E_',
    bio: '<style>body{display:none}</style> & "quoted" <iframe src="https://evil.example"></iframe>',
    email: 'not-an-email@@',
    website: 'javascript:alert(1)',
    githubUrl: 'data:text/html,<script>alert(1)</script>',
    xUrl: 'vbscript:msgbox(1)',
    linkedinUrl: 'not a url',
    skills: ['<b>Bad</b>', 'React', 'React', 'C++ | Sharp'],
    projects: [
      {
        id: 'hostile',
        name: 'Proj | <script>alert(2)</script>',
        description: 'line <img src=x onerror=alert(3)> and `ticks`',
        link: 'javascript:alert(4)',
        progress: 250,
      },
    ],
    now: '<iframe src="https://evil.example"></iframe>',
    next: 'Next | with *stars*',
    openTo: 'Open > closed & <unsafe>',
    closing: '</h2><script>alert(5)</script>',
    gameSiteEnabled: true,
    gameSiteUrl: 'javascript:alert(6)',
    gameSiteTagline: '<svg onload=alert(7)>',
  };

  const outputs = generateAllThemes(hostile);

  for (const theme of THEME_IDS) {
    it(`${theme}: escapes text, links and progress`, () => {
      const markdown = outputs[theme];
      expectSafeMarkdown(markdown, theme, 'Hostile');
      const html = stripCodeFences(markdown);
      expect(html).not.toContain('<script');
      expect(html).not.toContain('<style');
      expect(html).not.toContain('<img src=x');
      expect(html).not.toContain('<svg');
      expect(markdown).not.toContain('javascript:');
      expect(markdown).not.toContain('vbscript:');
      expect(markdown).not.toContain('data:text/html');
      expect(markdown).toContain('100%');
      expect(html).toContain('&lt;script&gt;');
    });
  }

  it('never duplicates a skill', () => {
    for (const theme of THEME_IDS) {
      const count = (outputs[theme].match(/\bReact\b/g) ?? []).length;
      expect(count, `${theme}: React once`).toBeLessThanOrEqual(2);
    }
  });
});

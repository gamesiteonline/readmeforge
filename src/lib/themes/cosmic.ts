import {
  badgeUrl,
  collapse,
  escapeHtml,
  imgLink,
  imgTag,
  link,
  mdInline,
  progressBar,
  typingUrl,
  withQuery,
} from '../format';
import { chunk, categorizeSkills, iconUrl } from '../skills';
import type { ProfileView } from '../view';
import { genericTypingLines } from '../view';
import {
  ACTIVITY_GRAPH,
  CAPSULE,
  HERO_DARK,
  HERO_LIGHT,
  STATS_CARD,
  STREAK_CARD,
} from './endpoints';

const FAHAD_TYPING_LINES = [
  'AI Architect',
  'Digital Craftsman',
  'Full-Stack Engineer',
  'Systems Thinker',
  'Always Shipping',
];

const FAHAD_ABOUT_ROWS: Array<[string, string, string]> = [
  ['🧠', 'AI and LLM integration', ''],
  ['⚙️', 'Full-stack application development', ''],
  ['🏗️', 'System architecture and scalable APIs', ''],
  ['☁️', 'Cloud infrastructure and deployment', ''],
  ['🔥', 'Always learning and trying new things', ''],
];

const FAHAD_TIMELINE: Array<[string, string, string]> = [
  ['01', 'Learn', 'Fell in love with code and systems'],
  ['02', 'Build', 'Made apps, APIs, and interfaces'],
  ['03', 'Ship', 'Put real products in front of real people'],
  ['04', 'Scale', 'Chasing AI, the cloud, and better design'],
];

const FAHAD_CONSTELLATION: Array<{ category: string; slugs: string[]; alt: string }> = [
  {
    category: 'Core',
    slugs: ['python', 'typescript', 'javascript', 'java', 'cpp'],
    alt: 'Python, TypeScript, JavaScript, Java, C++',
  },
  {
    category: 'Web',
    slugs: ['react', 'nextjs', 'flutter', 'tailwind'],
    alt: 'React, Next.js, Flutter, Tailwind',
  },
  {
    category: 'Backend',
    slugs: ['nodejs', 'django', 'fastapi', 'laravel'],
    alt: 'Node.js, Django, FastAPI, Laravel',
  },
  {
    category: 'Data',
    slugs: ['postgres', 'mongodb', 'supabase'],
    alt: 'PostgreSQL, MongoDB, Supabase',
  },
  {
    category: 'Cloud',
    slugs: ['docker', 'gcp', 'vercel'],
    alt: 'Docker, Google Cloud, Vercel',
  },
  {
    category: 'Design',
    slugs: ['figma', 'git', 'github'],
    alt: 'Figma, Git, GitHub',
  },
];

function centeredImage(src: string, alt: string, width = '100%'): string {
  return `<p align="center">\n  ${imgTag({ src, alt, width })}\n</p>`;
}

function divider(): string {
  const url = withQuery(CAPSULE, {
    type: 'rect',
    color: '0:00d4aa,50:7c3aed,100:00d4aa',
    height: 3,
    section: 'header',
  });
  return imgTag({ src: url, alt: 'Decorative mint-to-violet gradient divider', width: '100%' });
}

function heading(title: string): string {
  return `<h2 align="center">${title}</h2>`;
}

function heroBlock(view: ProfileView): string {
  if (view.isFahad) {
    const alt = `${view.name || 'Fahad'}, ${view.role || 'AI Architect and Full-Stack Developer'}. A starry space banner with mint and purple light.`;
    return `<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="${escapeHtml(HERO_LIGHT)}" />
    <source media="(prefers-color-scheme: dark)" srcset="${escapeHtml(HERO_DARK)}" />
    <img src="${escapeHtml(HERO_DARK)}" alt="${escapeHtml(alt)}" width="100%" loading="lazy" />
  </picture>
</p>`;
  }

  const bannerText = view.name || view.heroTitle || 'GitHub profile';
  const fontSize = bannerText.length > 22 ? 40 : bannerText.length > 15 ? 46 : 58;
  const url = withQuery(CAPSULE, {
    type: 'waving',
    color: '0:0d1117,35:1a1b3a,70:7c3aed,100:00d4aa',
    height: 220,
    section: 'header',
    text: bannerText,
    fontSize,
    fontColor: 'ffffff',
    desc: view.role || undefined,
    descSize: 18,
    descAlignY: 72,
    animation: 'twinkling',
  });
  return centeredImage(
    url,
    `${bannerText}${view.role ? `, ${view.role}` : ''}. A cosmic banner in mint and violet.`,
  );
}

function typingBlock(view: ProfileView): string {
  const lines = view.isFahad ? FAHAD_TYPING_LINES : genericTypingLines(view);
  const url = typingUrl({
    font: 'JetBrains Mono',
    weight: 700,
    size: 22,
    duration: 2400,
    pause: 700,
    color: '00D4AA',
    width: 600,
    lines,
  });
  return centeredImage(url, `Animated roles: ${lines.join(', ')}`, '600');
}

function contactBlock(view: ProfileView): string {
  const entries: string[] = [];
  const pill = (href: string, label: string, logo: string, alt: string) => {
    const url = badgeUrl({
      message: label,
      color: '0d1117',
      labelColor: '1a1b3a',
      logo,
      logoColor: '00d4aa',
    });
    entries.push(imgLink(href, { src: url, alt }));
  };

  if (view.website) pill(view.website, 'PORTFOLIO', 'googlechrome', 'Portfolio');
  if (view.github) pill(view.github, 'GITHUB', 'github', 'GitHub');
  if (view.mailto) pill(view.mailto, 'EMAIL', 'gmail', 'Email');
  if (view.x) pill(view.x, 'X', 'x', 'X profile');
  if (view.linkedin) pill(view.linkedin, 'LINKEDIN', 'linkedin', 'LinkedIn profile');

  if (!entries.length) return '';
  return `<p align="center">\n${entries.map((entry) => `  ${entry}`).join('\n')}\n</p>`;
}

function orbitBlock(): string {
  const url = withQuery(CAPSULE, {
    type: 'rect',
    color: '0:000000,100:000000',
    height: 90,
    section: 'header',
    text: '◉ · ◉ · ◉',
    fontSize: 34,
    fontColor: '00d4aa',
    animation: 'twinkling',
  });
  return centeredImage(url, 'Orbiting lights in deep space');
}

function orbitIcons(view: ProfileView): string {
  if (view.isFahad) {
    const url = iconUrl(['python', 'typescript', 'react', 'nextjs', 'fastapi', 'docker', 'gcp']);
    return centeredImage(
      url,
      'Core orbit: Python, TypeScript, React, Next.js, FastAPI, Docker, Google Cloud',
    );
  }
  const { known } = categorizeSkills(view.skills);
  const picked = known.slice(0, 7);
  if (!picked.length) return '';
  return centeredImage(
    iconUrl(picked.map((entry) => entry.slug)),
    `Core orbit: ${picked.map((entry) => entry.label).join(', ')}`,
  );
}

function nebulaBlock(view: ProfileView): string[] {
  const blocks: string[] = [heading('THE NEBULA')];
  const desc = view.isFahad
    ? 'AI · FULL-STACK · APIS · CLOUD · DESIGN'
    : view.role
      ? view.role.toUpperCase()
      : view.displayName.toUpperCase();
  const banner = withQuery(CAPSULE, {
    type: 'soft',
    color: '0:0d1117,35:1a1b3a,70:7c3aed,100:00d4aa',
    height: 140,
    section: 'header',
    text: 'ABOUT ME',
    fontSize: 38,
    fontColor: 'ffffff',
    desc,
    descSize: 15,
    descAlignY: 70,
    animation: 'twinkling',
  });
  blocks.push(
    centeredImage(banner, `About ${view.displayName}: ${desc.toLowerCase()}`),
  );
  if (view.bio) {
    blocks.push(`<p align="center"><em>${mdInline(view.bio)}</em></p>`);
  }

  const rows: string[] = [];
  if (view.isFahad) {
    for (const [emoji, label] of FAHAD_ABOUT_ROWS) {
      rows.push(`| ${emoji} | **${mdInline(label)}** |`);
    }
  } else {
    const entries: Array<[string, string, string]> = [
      ['🧠', 'What I do', view.role],
      ['⚙️', 'Now', view.now],
      ['🏗️', 'Next', view.next],
      ['☁️', 'Open to', view.openTo],
    ];
    for (const [emoji, label, value] of entries) {
      if (value) rows.push(`| ${emoji} | **${label}:** ${mdInline(value)} |`);
    }
    if (!rows.length && view.github) {
      rows.push(`| 🛰️ | **Find me on GitHub:** ${link(view.github, `@${view.githubUsername || view.username}`)} |`);
    }
  }
  if (rows.length) {
    blocks.push(['| | |', '| :---: | :--- |', ...rows].join('\n'));
  }
  return blocks;
}

function missionBlock(view: ProfileView): string[] {
  if (!view.projects.length) return [];
  const blocks: string[] = [
    heading('MISSION CONTROL'),
    '<p align="center"><code>telemetry // current projects</code></p>',
  ];
  const rows = view.projects.map((project) => {
    const name = project.link
      ? link(project.link, project.name)
      : `**${mdInline(project.name)}**`;
    const desc = project.description ? `<br><sub>${mdInline(project.description)}</sub>` : '';
    const orbit = '`▲`';
    const progress =
      project.progress !== undefined
        ? `\`${progressBar(project.progress)} ${project.progress}%\``
        : '`—`';
    return `| ${name}${desc} | ${orbit} | ${progress} |`;
  });
  blocks.push(['| ⚡ Mission | Orbit | Progress |', '| :--- | :---: | :--- |', ...rows].join('\n'));

  const exploring = view.isFahad
    ? 'Artificial intelligence · LLM orchestration · Cloud architecture · Advanced system design'
    : view.next;
  if (exploring) {
    blocks.push(`**Exploring next:** ${mdInline(exploring)}`);
  }
  return blocks;
}

function constellationBlock(view: ProfileView): string[] {
  const blocks: string[] = [heading('TECH CONSTELLATION')];
  blocks.push('<p align="center"><code>connected nodes // the stack that ships</code></p>');

  const rows: string[] = [];
  let badgeEntries: Array<{ label: string }> = [];

  if (view.isFahad) {
    const columns = 3;
    rows.push('| Core | Web | Backend |', '| :---: | :---: | :---: |');
    rows.push(
      `| ${FAHAD_CONSTELLATION.slice(0, columns)
        .map((group) => imgTag({ src: iconUrl(group.slugs), alt: group.alt }))
        .join(' | ')} |`,
    );
    rows.push('| **Data** | **Cloud** | **Design** |');
    rows.push(
      `| ${FAHAD_CONSTELLATION.slice(columns)
        .map((group) => imgTag({ src: iconUrl(group.slugs), alt: group.alt }))
        .join(' | ')} |`,
    );
    badgeEntries = categorizeSkills(view.skills).unknown.map((label) => ({ label }));
  } else {
    const { groups, unknown } = categorizeSkills(view.skills);
    badgeEntries = unknown.map((label) => ({ label }));
    if (groups.length) {
      const columns = Math.min(3, groups.length);
      const groupChunks = chunk(groups, columns);
      groupChunks.forEach((groupChunk, chunkIndex) => {
        const pad = Array.from({ length: columns - groupChunk.length }, () => '');
        const headerCells = [
          ...groupChunk.map((group) => `**${group.category}**`),
          ...pad,
        ];
        const iconCells = [
          ...groupChunk.map((group) =>
            imgTag({
              src: iconUrl(group.items.map((item) => item.slug)),
              alt: group.items.map((item) => item.label).join(', '),
            }),
          ),
          ...pad,
        ];
        if (chunkIndex === 0) {
          rows.push(`| ${headerCells.join(' | ')} |`);
          rows.push(`| ${Array.from({ length: columns }, () => ':---:').join(' | ')} |`);
        } else {
          rows.push(`| ${headerCells.join(' | ')} |`);
        }
        rows.push(`| ${iconCells.join(' | ')} |`);
      });
    }
  }

  if (rows.length) blocks.push(rows.join('\n'));

  if (badgeEntries.length) {
    const badges = badgeEntries.map((entry) => {
      const url = badgeUrl({ message: entry.label, color: '1a1b3a', style: 'for-the-badge' });
      return imgTag({ src: url, alt: `${entry.label} badge` });
    });
    blocks.push(`<p align="center">\n${badges.map((badge) => `  ${badge}`).join('\n')}\n</p>`);
  }

  if (!rows.length && !badgeEntries.length) return [];
  return blocks;
}

function observatoryBlock(view: ProfileView): string[] {
  const rows: string[] = [];
  if (view.now) rows.push(`| ☀️ **Now** | ${mdInline(view.now)} |`);
  if (view.next) rows.push(`| 🌙 **Next** | ${mdInline(view.next)} |`);
  if (view.openTo) rows.push(`| 🪐 **Open to** | ${mdInline(view.openTo)} |`);
  if (!rows.length) return [];
  return [
    heading('THE OBSERVATORY'),
    '<p align="center"><code>current focus // watch the sky</code></p>',
    ['| Body | Meaning |', '| :---: | :--- |', ...rows].join('\n'),
  ];
}

function timelineBlock(view: ProfileView): string[] {
  const blocks: string[] = [
    heading('THE TIMELINE'),
    '<p align="center"><code>the road so far // no dates, only direction</code></p>',
  ];
  if (view.isFahad) {
    const rows = FAHAD_TIMELINE.map(
      ([step, chapter, happened]) => `| \`${step}\` | **${chapter}** | ${mdInline(happened)} |`,
    );
    blocks.push(['| Step | Chapter | What happened |', '| :---: | :--- | :--- |', ...rows].join('\n'));
    return blocks;
  }

  const entries: Array<[string, string, string]> = [];
  if (view.now) entries.push(['01', 'Now', view.now]);
  if (view.next) entries.push(['02', 'Next', view.next]);
  if (view.openTo) entries.push(['03', 'Open to', view.openTo]);
  if (!entries.length) return [];
  const rows = entries.map(
    ([step, chapter, happened]) => `| \`${step}\` | **${chapter}** | ${mdInline(happened)} |`,
  );
  blocks.push(['| Step | Chapter | What happened |', '| :---: | :--- | :--- |', ...rows].join('\n'));
  return blocks;
}

function liveSignalBlock(view: ProfileView): string[] {
  const username = view.githubUsername;
  if (!username) return [];

  const stats = withQuery(`${STATS_CARD}/`, {
    username,
    show_icons: 'true',
    theme: 'tokyonight',
    title_color: '00d4aa',
    icon_color: '7c3aed',
    text_color: 'c9d1d9',
    hide_border: 'true',
    bg_color: '0d1117',
    count_private: 'true',
    include_all_commits: 'true',
  });
  const streak = withQuery(STREAK_CARD, {
    user: username,
    theme: 'tokyonight',
    hide_border: 'true',
    border: '7C3AED',
    fire: '00D4AA',
    ring: '00D4AA',
    background: '0d1117',
    currStreakLabel: '00D4AA',
    sideLabels: 'c9d1d9',
    dates: '8b949e',
  });
  const activity = withQuery(ACTIVITY_GRAPH, {
    username,
    bg_color: '0d1117',
    color: '00d4aa',
    line: '7c3aed',
    point: 'c9d1d9',
    area: 'true',
    area_color: '7c3aed',
    hide_border: 'true',
    title_color: '00d4aa',
  });

  const owner = view.displayName;
  return [
    heading('LIVE SIGNAL'),
    '<p align="center"><code>github telemetry // stats</code></p>',
    `<p align="center">\n  ${imgTag({ src: stats, alt: `${owner}'s GitHub stats`, width: '49%' })}\n  ${imgTag({ src: streak, alt: `${owner}'s GitHub streak`, width: '49%' })}\n</p>`,
    `<p align="center">\n  ${imgTag({ src: activity, alt: `${owner}'s GitHub activity graph`, width: '100%' })}\n</p>`,
  ];
}

function gameSiteBlock(view: ProfileView): string[] {
  if (!view.gameSiteEnabled) return [];
  const banner = withQuery(CAPSULE, {
    type: 'rect',
    color: '0:0d1117,50:1a1b3a,100:7c3aed',
    height: 120,
    section: 'header',
    text: 'GAME SITE ONLINE',
    fontSize: 40,
    fontColor: '00d4aa',
    animation: 'twinkling',
  });
  const badges: string[] = [];
  if (view.gameSiteUrl) {
    badges.push(
      imgLink(view.gameSiteUrl, {
        src: badgeUrl({
          message: 'PLAY NOW',
          color: '00d4aa',
          logo: 'googlechrome',
          logoColor: '0d1117',
        }),
        alt: view.isFahad ? 'Play Game Site Online' : 'Visit Game Site Online',
      }),
    );
  }
  if (view.mailto) {
    badges.push(
      imgLink(view.mailto, {
        src: badgeUrl({
          message: 'SAY HI',
          color: '7c3aed',
          logo: 'gmail',
          logoColor: 'ffffff',
        }),
        alt: view.isFahad ? 'Email Fahad' : `Email ${view.displayName}`,
      }),
    );
  }

  const blocks: string[] = [
    heading('GAME SITE ONLINE'),
    centeredImage(banner, 'Game Site Online'),
  ];
  if (badges.length) {
    blocks.push(`<p align="center">\n${badges.map((badge) => `  ${badge}`).join('\n')}\n</p>`);
  }
  if (view.gameSiteTagline) {
    blocks.push(`<p align="center"><strong>${mdInline(view.gameSiteTagline)}</strong></p>`);
  }
  return blocks;
}

export function generateCosmic(view: ProfileView): string {
  const blocks: string[] = ['<!-- Forged with ReadmeForge · Cosmic Void -->'];

  blocks.push(heroBlock(view));
  blocks.push(typingBlock(view));
  const contact = contactBlock(view);
  if (contact) blocks.push(contact);
  blocks.push(divider());

  blocks.push(heading('THE VOID'));
  blocks.push('<p align="center"><code>signal acquired // something is moving out there</code></p>');
  blocks.push(orbitBlock());
  const orbit = orbitIcons(view);
  if (orbit) blocks.push(orbit);

  blocks.push(...nebulaBlock(view));
  blocks.push(...missionBlock(view));

  const constellation = constellationBlock(view);
  if (constellation.length) blocks.push(...constellation);
  blocks.push(...observatoryBlock(view));
  blocks.push(...timelineBlock(view));
  blocks.push(...liveSignalBlock(view));
  blocks.push(...gameSiteBlock(view));

  if (view.closing) {
    blocks.push(divider());
    const rocket =
      view.isFahad && collapse(view.closing) === 'Keep building. Keep learning. Keep shipping.'
        ? ' 🚀'
        : '';
    blocks.push(`<p align="center"><em>${mdInline(view.closing)}${rocket}</em></p>`);
  }

  return blocks.join('\n\n') + '\n';
}

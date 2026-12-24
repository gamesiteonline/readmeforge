import {
  badgeUrl,
  imgLink,
  imgTag,
  link,
  mdInline,
  progressBar,
  withQuery,
} from '../format';
import type { ProjectView, ProfileView } from '../view';
import type { SystemThemeSpec } from './system';
import { assetUrl } from '../svgAssets';
import { STATS_CARD, STREAK_CARD } from './endpoints';

function hex(color: string): string {
  return color.replace(/^#/, '');
}

function center(src: string, alt: string, width = '100%'): string {
  return `<p align="center">\n  ${imgTag({ src, alt, width })}\n</p>`;
}

function card(view: ProfileView, spec: SystemThemeSpec, kind: 'about' | 'projects' | 'stack' | 'connect', label: string): string {
  const alt = `${view.displayName} ${label} - ${spec.name} theme card`;
  return center(assetUrl(view, spec.id, kind), alt);
}

function banner(view: ProfileView, spec: SystemThemeSpec): string {
  return center(
    assetUrl(view, spec.id, 'banner'),
    `${view.displayName}${view.role ? `, ${view.role}` : ''} - ${spec.name} theme banner`,
  );
}

function contactBadges(view: ProfileView, spec: SystemThemeSpec): string {
  const p = spec.pack;
  const logoColor = hex(p.ink);
  const labelColor = hex(p.panel);
  const entries: string[] = [];
  const pill = (href: string, label: string, message: string, logo: string, alt: string, color: string) => {
    entries.push(
      imgLink(href, {
        src: badgeUrl({ label, message, color: hex(color), labelColor, logo, logoColor }),
        alt,
      }),
    );
  };
  if (view.website) pill(view.website, 'PORTFOLIO', 'OPEN', 'googlechrome', 'Portfolio', p.accent);
  if (view.github) pill(view.github, 'GITHUB', 'VISIT', 'github', 'GitHub profile', p.accent2);
  if (view.mailto) pill(view.mailto, 'EMAIL', 'HELLO', 'gmail', `Email ${view.displayName}`, p.accent);
  if (view.x) pill(view.x, 'X', 'FOLLOW', 'x', 'X profile', p.accent2);
  if (view.linkedin) pill(view.linkedin, 'LINKEDIN', 'CONNECT', 'linkedin', 'LinkedIn profile', p.accent);
  if (!entries.length) return '';
  return `<p align="center">\n${entries.map((entry) => `  ${entry}`).join('\n')}\n</p>`;
}

function skillBadges(view: ProfileView, spec: SystemThemeSpec): string {
  if (!view.skills.length) return '';
  const p = spec.pack;
  const badges = view.skills.map((skill, index) =>
    imgTag({
      src: badgeUrl({
        message: skill,
        color: hex(index % 2 === 0 ? p.accent : p.accent2),
        style: 'for-the-badge',
      }),
      alt: `${skill} badge`,
    }),
  );
  return `<p align="center">\n${badges.map((entry) => `  ${entry}`).join('\n')}\n</p>`;
}

function statsBlock(view: ProfileView, spec: SystemThemeSpec): string {
  if (!view.githubUsername) return '';
  const p = spec.pack;
  const stats = withQuery(`${STATS_CARD}/`, {
    username: view.githubUsername,
    show_icons: 'true',
    bg_color: hex(p.panel),
    title_color: hex(p.accent),
    text_color: hex(p.ink),
    icon_color: hex(p.accent2),
    hide_border: 'true',
    count_private: 'true',
    include_all_commits: 'true',
  });
  const streak = withQuery(STREAK_CARD, {
    user: view.githubUsername,
    hide_border: 'true',
    background: hex(p.panel),
    border: hex(p.border),
    stroke: hex(p.border),
    ring: hex(p.accent),
    fire: hex(p.accent2),
    currStreakNum: hex(p.ink),
    currStreakLabel: hex(p.accent),
    sideNums: hex(p.ink),
    sideLabels: hex(p.accent),
    dates: hex(p.muted),
  });
  return `<p align="center">\n  ${imgTag({ src: stats, alt: `${view.displayName}'s GitHub stats`, width: '49%' })}\n  ${imgTag({ src: streak, alt: `${view.displayName}'s GitHub streak`, width: '49%' })}\n</p>`;
}

function projectName(project: ProjectView): string {
  return project.link ? link(project.link, project.name) : `**${mdInline(project.name)}**`;
}

function progressText(project: ProjectView, filled = '█', empty = '░'): string {
  return project.progress !== undefined
    ? `\`${progressBar(project.progress, 10, filled, empty)} ${project.progress}%\``
    : '—';
}

function handle(view: ProfileView): string {
  return view.githubUsername || view.username.replace(/^@/, '') || 'profile';
}

function nowNextOpen(view: ProfileView): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  if (view.now) rows.push(['NOW', view.now]);
  if (view.next) rows.push(['NEXT', view.next]);
  if (view.openTo) rows.push(['OPEN TO', view.openTo]);
  return rows;
}

function identityLine(view: ProfileView): string {
  const bits = [`<strong>${mdInline(view.name || view.displayName)}</strong>`];
  if (view.role) bits.push(mdInline(view.role));
  return `<p>${bits.join(' · ')}</p>`;
}

function projectsTable(view: ProfileView, headers: [string, string, string], numHeader = '#'): string {
  const rows = view.projects.map((project, index) => {
    const num = String(index + 1).padStart(2, '0');
    return `| ${num} | ${projectName(project)} | ${project.description ? mdInline(project.description) : '—'} | ${progressText(project)} |`;
  });
  return [`| ${numHeader} | ${headers[0]} | ${headers[1]} | ${headers[2]} |`, '| :---: | :--- | :--- | :--- |', ...rows].join('\n');
}

function gameSiteLine(view: ProfileView, spec: SystemThemeSpec): string {
  if (!view.gameSiteEnabled || !view.gameSiteUrl) return '';
  const p = spec.pack;
  const badge = imgLink(view.gameSiteUrl, {
    src: badgeUrl({
      label: 'GAME SITE',
      message: 'PLAY NOW',
      color: hex(p.accent),
      labelColor: hex(p.panel),
      logo: 'googlechrome',
      logoColor: hex(p.ink),
    }),
    alt: view.isFahad ? 'Play Game Site Online' : 'Visit Game Site Online',
  });
  return [
    `<p align="center">\n  ${badge}\n</p>`,
    view.gameSiteTagline ? `<p align="center"><strong>${mdInline(view.gameSiteTagline)}</strong></p>` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

interface AltCopy {
  work: string;
  about: string;
  stack: string;
  status: string;
  stats: string;
  contact: string;
}

/** Extra structural variants for the original families. Variant 1 is work-first, variant 2 is profile-first. */
const ALT_COPY: Record<string, AltCopy> = {
  blueprint: { work: 'DRAWING INDEX', about: 'GENERAL NOTES', stack: 'MATERIAL LIST', status: 'REVISION LOG', stats: 'SITE READOUT', contact: 'ISSUE DESK' },
  pixel: { work: 'QUEST LOG', about: 'PLAYER CARD', stack: 'INVENTORY GRID', status: 'SAVE FLAGS', stats: 'LEADERBOARD', contact: 'PARTY LIST' },
  noir: { work: 'EVIDENCE LOG', about: 'CASE FILE', stack: 'CREDITS', status: 'SCENE NOTES', stats: 'BOX OFFICE', contact: 'AGENT CONTACT' },
  solar: { work: 'HARVEST LIST', about: 'ROOTS', stack: 'GARDEN TOOLS', status: 'SEASON PLAN', stats: 'GROWTH DATA', contact: 'OPEN GATES' },
  neubrutal: { work: 'BIG WORK LIST', about: 'THE HUMAN', stack: 'TOOL BOX', status: 'NOW BOARD', stats: 'BIG NUMBERS', contact: 'SHOUT OUT' },
  split: { work: 'WORK QUEUE', about: 'LEFT COLUMN', stack: 'TOOLS', status: 'STATUS STRIP', stats: 'METRICS', contact: 'CONTACT STRIP' },
  timeline: { work: 'MILESTONE LOG', about: 'ORIGIN', stack: 'TRAIL KIT', status: 'NEXT STEPS', stats: 'TRACK RECORD', contact: 'TRAIL END' },
  mosaic: { work: 'TILE LIST', about: 'CORNER TILE', stack: 'STACK TILES', status: 'LIVE TILES', stats: 'NUMBER TILES', contact: 'LINK TILES' },
  zine: { work: 'SET LIST', about: 'SCENE REPORT', stack: 'GEAR', status: 'TOUR NOTES', stats: 'CROWD NUMBERS', contact: 'MAILING LIST' },
  minimal: { work: 'Work index', about: 'Profile', stack: 'Tools', status: 'Now', stats: 'GitHub', contact: 'Elsewhere' },
};

type AltMode = 'work-first' | 'profile-first';

function projectList(view: ProfileView): string {
  if (!view.projects.length) return '- No projects yet.';
  return view.projects
    .map((project) => {
      const bits = [`**${projectName(project)}**`];
      if (project.description) bits.push(mdInline(project.description));
      if (project.progress !== undefined) bits.push(progressText(project));
      return `- ${bits.join(' — ')}`;
    })
    .join('\n');
}

function statusList(view: ProfileView): string {
  const rows = nowNextOpen(view);
  if (!rows.length) return '- **STATUS** — Available';
  return rows.map(([label, value]) => `- **${label}** — ${mdInline(value)}`).join('\n');
}

function keyValueTable(headers: [string, string], rows: Array<[string, string]>): string {
  return [
    `| ${headers[0]} | ${headers[1]} |`,
    '| :--- | :--- |',
    ...rows.filter(([, value]) => value).map(([key, value]) => `| ${key} | ${value} |`),
  ].join('\n');
}

function statusTable(view: ProfileView, headers: [string, string] = ['STAGE', 'SIGNAL']): string {
  const rows = nowNextOpen(view);
  return keyValueTable(
    headers,
    rows.length ? rows.map(([label, value]) => [`**${label}**`, mdInline(value)]) : [['**STATUS**', 'Available']],
  );
}

function altStructure(view: ProfileView, spec: SystemThemeSpec, mode: AltMode, copy: AltCopy): string {
  const blocks: string[] = [
    `<!-- Forged with ReadmeForge · ${spec.name} (${spec.family} layout / ${spec.pack.id} pack) -->`,
    banner(view, spec),
    `# ${mdInline(view.heroTitle)}`,
    identityLine(view),
  ];
  const status = nowNextOpen(view);
  const contacts = contactBadges(view, spec);
  const skills = skillBadges(view, spec);
  const stats = statsBlock(view, spec);
  const game = gameSiteLine(view, spec);

  const aboutSection = () => {
    blocks.push(`## ${copy.about}`);
    blocks.push(card(view, spec, 'about', 'profile'));
    if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
  };
  const projectsSection = (asTable: boolean) => {
    blocks.push(`## ${copy.work}`);
    blocks.push(card(view, spec, 'projects', 'projects'));
    blocks.push(
      view.projects.length
        ? asTable
          ? projectsTable(view, ['PROJECT', 'DETAIL', 'PROGRESS'])
          : projectList(view)
        : '- No projects yet.',
    );
  };
  const stackSection = () => {
    blocks.push(`## ${copy.stack}`);
    blocks.push(card(view, spec, 'stack', 'stack'));
    blocks.push(skills || 'No skills listed.');
  };
  const statusSection = () => {
    blocks.push(`## ${copy.status}`);
    blocks.push(
      status.length
        ? keyValueTable(['STAGE', 'SIGNAL'], status.map(([label, value]) => [`**${label}**`, mdInline(value)]))
        : '- **STATUS** — Available',
    );
  };
  const statsSection = () => {
    blocks.push(`## ${copy.stats}`);
    blocks.push(stats || 'Add a GitHub username to show stats.');
  };
  const contactSection = () => {
    blocks.push(`## ${copy.contact}`);
    blocks.push(card(view, spec, 'connect', 'contact'));
    blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
  };

  if (mode === 'work-first') {
    projectsSection(true);
    statsSection();
    aboutSection();
    statusSection();
    stackSection();
    contactSection();
  } else {
    aboutSection();
    statusSection();
    projectsSection(false);
    stackSection();
    statsSection();
    contactSection();
  }
  if (game) blocks.push(game);
  if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
  return blocks.join('\n\n');
}

export function generateSystemTheme(view: ProfileView, spec: SystemThemeSpec): string {
  const blocks: string[] = [`<!-- Forged with ReadmeForge · ${spec.name} (${spec.family} layout / ${spec.pack.id} pack) -->`];
  const contacts = contactBadges(view, spec);
  const skills = skillBadges(view, spec);
  const stats = statsBlock(view, spec);
  const game = gameSiteLine(view, spec);
  const status = nowNextOpen(view);

  // The original layout families use variant 0 for their first theme and extra structures after that.
  const alt = ALT_COPY[spec.family];
  if (alt && spec.variant > 0) {
    return `${altStructure(view, spec, spec.variant === 1 ? 'work-first' : 'profile-first', alt)}\n`;
  }

  switch (spec.family) {
    case 'blueprint': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(`<p><code>@${mdInline(handle(view))}</code> · ${identityLine(view).replace(/^<p>|<\/p>$/g, '')}</p>`);
      blocks.push('## FIG. 01 / PROFILE SPEC');
      blocks.push(card(view, spec, 'about', 'profile'));
      const specRows: string[] = [`| NAME | ${mdInline(view.name || view.displayName)} |`];
      if (view.role) specRows.push(`| ROLE | ${mdInline(view.role)} |`);
      if (view.bio) specRows.push(`| BRIEF | ${mdInline(view.bio)} |`);
      for (const [label, value] of status) specRows.push(`| ${label} | ${mdInline(value)} |`);
      blocks.push(['| FIELD | SPECIFICATION |', '| :--- | :--- |', ...specRows].join('\n'));
      blocks.push('## FIG. 02 / COMPONENT SCHEDULE');
      blocks.push(card(view, spec, 'projects', 'projects'));
      if (view.projects.length) {
        blocks.push(projectsTable(view, ['COMPONENT', 'DESCRIPTION', 'STATUS'], 'REF'));
        blocks.push(view.projects.map((p, i) => `\`P-${String(i + 1).padStart(2, '0')}\` ${projectName(p)}`).join(' · '));
      } else {
        blocks.push('| REF | COMPONENT | DESCRIPTION | STATUS |\n| :---: | :--- | :--- | :--- |\n| — | No components yet | — | — |');
      }
      blocks.push('## FIG. 03 / MATERIALS');
      blocks.push(card(view, spec, 'stack', 'stack'));
      blocks.push(skills || 'No materials listed.');
      blocks.push('## FIG. 04 / FIELD TELEMETRY');
      blocks.push(stats || 'Add a GitHub username to show telemetry.');
      blocks.push('## FIG. 05 / INTERFACE');
      blocks.push(card(view, spec, 'connect', 'connect'));
      blocks.push(contacts || `GitHub interface: @${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> **NOTE:** ${mdInline(view.closing)}`);
      break;
    }

    case 'pixel': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      blocks.push('## PLAYER STATUS');
      blocks.push(card(view, spec, 'about', 'player'));
      const playerRows: string[] = [
        `| NAME | **${mdInline(view.name || view.displayName)}** |`,
        `| HANDLE | @${mdInline(handle(view))} |`,
      ];
      if (view.role) playerRows.push(`| CLASS | ${mdInline(view.role)} |`);
      if (view.bio) playerRows.push(`| BIO | ${mdInline(view.bio)} |`);
      blocks.push(['| STAT | VALUE |', '| :--- | :--- |', ...playerRows].join('\n'));
      blocks.push('## ACTIVE QUESTS');
      blocks.push(card(view, spec, 'projects', 'quests'));
      blocks.push(
        view.projects.length
          ? projectsTable(view, ['QUEST', 'OBJECTIVE', 'XP'], 'STAGE').replace(/\| :---: \| :--- \| :--- \| :--- \|/, '| :---: | :--- | :--- | :--- |')
          : '| STAGE | QUEST | OBJECTIVE | XP |\n| :---: | :--- | :--- | :--- |\n| — | No active quests | — | — |',
      );
      if (view.projects.length) {
        const questRows = view.projects.map(
          (p, i) => `| ${String(i + 1).padStart(2, '0')} | ${projectName(p)} | ${p.description ? mdInline(p.description) : '—'} | ${progressText(p, '▰', '▱')} |`,
        );
        blocks[blocks.length - 1] = ['| STAGE | QUEST | OBJECTIVE | XP |', '| :---: | :--- | :--- | :--- |', ...questRows].join('\n');
      }
      blocks.push('## INVENTORY');
      blocks.push(card(view, spec, 'stack', 'inventory'));
      blocks.push(skills || 'Inventory is empty.');
      blocks.push('## WORLD FLAGS');
      if (status.length) {
        blocks.push(['| FLAG | VALUE |', '| :--- | :--- |', ...status.map(([l, v]) => `| ${l} | ${mdInline(v)} |`)].join('\n'));
      } else {
        blocks.push('| FLAG | VALUE |\n| :--- | :--- |\n| MODE | Ready |');
      }
      blocks.push('## HIGH SCORES');
      blocks.push(stats || 'Connect a GitHub username to load scores.');
      blocks.push('## PARTY');
      blocks.push(card(view, spec, 'connect', 'party'));
      blocks.push(contacts || `Send a party invite: @${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`## CONTINUE?\n\n<p align="center"><strong>${mdInline(view.closing)}</strong></p>`);
      break;
    }

    case 'noir': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(`<p align="center"><em>${mdInline(view.name || view.displayName)}${view.role ? ` — ${mdInline(view.role)}` : ''}</em></p>`);
      blocks.push('## ACT I — THE PROFILE');
      blocks.push(card(view, spec, 'about', 'profile'));
      if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
      blocks.push(`<p><strong>Starring:</strong> ${mdInline(view.name || view.displayName)} · <strong>As:</strong> ${mdInline(view.role || 'The Builder')}</p>`);
      blocks.push('## ACT II — THE CASES');
      blocks.push(card(view, spec, 'projects', 'cases'));
      blocks.push(
        view.projects.length
          ? projectsTable(view, ['CASE', 'EVIDENCE', 'STATUS'], 'FILE')
          : '| FILE | CASE | EVIDENCE | STATUS |\n| :---: | :--- | :--- | :--- |\n| — | No cases on file | — | — |',
      );
      blocks.push('## ACT III — THE MAKER');
      blocks.push(card(view, spec, 'stack', 'stack'));
      blocks.push(skills || 'No credits yet.');
      blocks.push('## SCENE NOTES');
      if (status.length) {
        blocks.push(['| SCENE | NOTE |', '| :--- | :--- |', ...status.map(([l, v]) => `| ${l} | ${mdInline(v)} |`)].join('\n'));
      } else {
        blocks.push('| SCENE | NOTE |\n| :--- | :--- |\n| OPENING | Fade in on the work |');
      }
      blocks.push('## THE RECORD');
      blocks.push(stats || 'No public record yet.');
      blocks.push('## CREDITS');
      blocks.push(card(view, spec, 'connect', 'credits'));
      blocks.push(contacts || `Find the lead at @${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`---\n\n<p align="center"><em>${mdInline(view.closing)}</em></p>\n\n<p align="center"><sub>— FIN —</sub></p>`);
      break;
    }

    case 'solar': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(`<p align="center">${identityLine(view).replace(/^<p>|<\/p>$/g, '')}</p>`);
      blocks.push('## THE BRIGHT SIDE');
      blocks.push(card(view, spec, 'about', 'about'));
      if (view.bio) blocks.push(`<p align="center"><em>${mdInline(view.bio)}</em></p>`);
      blocks.push('## GROWING NOW');
      blocks.push(card(view, spec, 'projects', 'projects'));
      blocks.push(
        view.projects.length
          ? projectsTable(view, ['PROJECT', 'WHAT IT DOES', 'PROGRESS'])
          : '| # | PROJECT | WHAT IT DOES | PROGRESS |\n| :---: | :--- | :--- | :--- |\n| — | Nothing planted yet | — | — |',
      );
      blocks.push('## TOOLKIT');
      blocks.push(card(view, spec, 'stack', 'toolkit'));
      blocks.push(skills || 'No tools listed yet.');
      blocks.push('## THIS SEASON');
      if (status.length) {
        blocks.push(['| SEASON | INTENTION |', '| :--- | :--- |', ...status.map(([l, v]) => `| ${l} | ${mdInline(v)} |`)].join('\n'));
      } else {
        blocks.push('| SEASON | INTENTION |\n| :--- | :--- |\n| TODAY | Keep growing |');
      }
      blocks.push('## BY THE NUMBERS');
      blocks.push(stats || 'Add a GitHub username to show numbers.');
      blocks.push('## SAY HELLO');
      blocks.push(card(view, spec, 'connect', 'connect'));
      blocks.push(contacts || `Reach out at @${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`<p align="center"><strong>${mdInline(view.closing)}</strong></p>`);
      break;
    }

    case 'neubrutal': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      blocks.push('## WHO I AM');
      blocks.push(card(view, spec, 'about', 'about'));
      const whoRows: string[] = [`| NAME | ${mdInline(view.name || view.displayName)} |`];
      if (view.role) whoRows.push(`| ROLE | ${mdInline(view.role)} |`);
      if (view.bio) whoRows.push(`| BIO | ${mdInline(view.bio)} |`);
      whoRows.push(`| HANDLE | @${mdInline(handle(view))} |`);
      blocks.push(['| FIELD | VALUE |', '| :--- | :--- |', ...whoRows].join('\n'));
      blocks.push('## SELECTED WORK');
      blocks.push(card(view, spec, 'projects', 'projects'));
      blocks.push(
        view.projects.length
          ? projectsTable(view, ['PROJECT', 'WHAT IT IS', 'PROGRESS'])
          : '| # | PROJECT | WHAT IT IS | PROGRESS |\n| :---: | :--- | :--- | :--- |\n| — | No projects yet | — | — |',
      );
      blocks.push('## THE STACK');
      blocks.push(card(view, spec, 'stack', 'stack'));
      blocks.push(skills || 'No stack listed yet.');
      if (status.length) {
        blocks.push('## CURRENTLY');
        blocks.push(['| MODE | STATUS |', '| :--- | :--- |', ...status.map(([l, v]) => `| **${l}** | ${mdInline(v)} |`)].join('\n'));
      }
      blocks.push('## NUMBERS');
      blocks.push(stats || 'Add a GitHub username to show numbers.');
      blocks.push('## SAY HI');
      blocks.push(card(view, spec, 'connect', 'connect'));
      blocks.push(contacts || `Say hi at @${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> **${mdInline(view.closing)}**`);
      break;
    }

    case 'split': {
      blocks.push(banner(view, spec));
      blocks.push('## PROFILE');
      blocks.push(card(view, spec, 'about', 'profile'));
      blocks.push(
        [
          '| ME | SIGNAL |',
          '| :--- | :--- |',
          `| **${mdInline(view.name || view.displayName)}**<br>${view.role ? mdInline(view.role) : 'Builder'} | ${view.bio ? mdInline(view.bio) : '—'} |`,
          `| @${mdInline(handle(view))} | ${status.length ? status.map(([l, v]) => `**${l}:** ${mdInline(v)}`).join('<br>') : '—'} |`,
        ].join('\n'),
      );
      blocks.push('## WORK LOG');
      blocks.push(card(view, spec, 'projects', 'work'));
      blocks.push(
        view.projects.length
          ? projectsTable(view, ['PROJECT', 'NOTES', 'PROGRESS'])
          : '| # | PROJECT | NOTES | PROGRESS |\n| :---: | :--- | :--- | :--- |\n| — | Empty work log | — | — |',
      );
      blocks.push('## TOOLBOX');
      blocks.push(card(view, spec, 'stack', 'toolbox'));
      blocks.push(skills || 'No tools listed yet.');
      blocks.push('## METRICS');
      blocks.push(stats || 'Add a GitHub username to show metrics.');
      blocks.push('## CONTACT');
      blocks.push(card(view, spec, 'connect', 'contact'));
      blocks.push(contacts || `Find me at @${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`<p><em>${mdInline(view.closing)}</em></p>`);
      break;
    }

    case 'timeline': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      if (view.bio) blocks.push(`<p><em>${mdInline(view.bio)}</em></p>`);
      blocks.push('## THE ROAD SO FAR');
      blocks.push(card(view, spec, 'projects', 'milestones'));
      const milestoneRows = view.projects.map(
        (p, i) => `| \`${String(i + 1).padStart(2, '0')}\` | ${projectName(p)} | ${p.description ? mdInline(p.description) : '—'} | ${progressText(p)} |`,
      );
      blocks.push(
        ['| STEP | MILESTONE | DETAIL | PROGRESS |', '| :---: | :--- | :--- | :--- |', ...(milestoneRows.length ? milestoneRows : ['| — | No milestones yet | — | — |'])].join('\n'),
      );
      blocks.push('## CURRENT SIGNAL');
      blocks.push(card(view, spec, 'about', 'signal'));
      if (status.length) {
        blocks.push(['| STAGE | FOCUS |', '| :---: | :--- |', ...status.map(([l, v], i) => `| \`${String(i + 1).padStart(2, '0')}\` **${l}** | ${mdInline(v)} |`)].join('\n'));
      } else {
        blocks.push('| STAGE | FOCUS |\n| :---: | :--- |\n| `01` **NOW** | Keep going |');
      }
      blocks.push('## KIT');
      blocks.push(card(view, spec, 'stack', 'kit'));
      blocks.push(skills || 'No kit listed yet.');
      blocks.push('## PROOF');
      blocks.push(stats || 'Add a GitHub username to show proof.');
      blocks.push('## CONTACT');
      blocks.push(card(view, spec, 'connect', 'contact'));
      blocks.push(contacts || `Follow the trail to @${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`---\n\n**${mdInline(view.closing)}**`);
      break;
    }

    case 'mosaic': {
      blocks.push(banner(view, spec));
      blocks.push('## THE MOSAIC');
      blocks.push(card(view, spec, 'about', 'mosaic'));
      blocks.push(
        [
          '| TILE | CONTENT |',
          '| :--- | :--- |',
          `| **ME** | ${mdInline(view.name || view.displayName)}${view.role ? ` · ${mdInline(view.role)}` : ''} |`,
          `| **STORY** | ${view.bio ? mdInline(view.bio) : '—'} |`,
          `| **NOW** | ${view.now ? mdInline(view.now) : '—'} |`,
          `| **NEXT** | ${view.next ? mdInline(view.next) : '—'} |`,
          `| **OPEN TO** | ${view.openTo ? mdInline(view.openTo) : '—'} |`,
        ].join('\n'),
      );
      blocks.push('## PIECES');
      blocks.push(card(view, spec, 'projects', 'pieces'));
      blocks.push(
        view.projects.length
          ? projectsTable(view, ['PROJECT', 'ABOUT IT', 'PROGRESS'])
          : '| # | PROJECT | ABOUT IT | PROGRESS |\n| :---: | :--- | :--- | :--- |\n| — | No pieces yet | — | — |',
      );
      blocks.push('## STACK');
      blocks.push(card(view, spec, 'stack', 'stack'));
      blocks.push(skills || 'No skills listed yet.');
      blocks.push('## NUMBERS');
      blocks.push(stats || 'Add a GitHub username to show numbers.');
      blocks.push('## LINKS');
      blocks.push(card(view, spec, 'connect', 'links'));
      blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'zine': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(`<p><strong>${mdInline(view.name || view.displayName)}</strong> // ${view.role ? mdInline(view.role) : 'MAKER'} // @${mdInline(handle(view))}</p>`);
      blocks.push('## 01 / WHO');
      blocks.push(card(view, spec, 'about', 'who'));
      if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
      blocks.push(`<p>${view.name ? mdInline(view.name) : mdInline(view.displayName)}${view.role ? ` — ${mdInline(view.role)}` : ''}</p>`);
      blocks.push('## 02 / MADE');
      blocks.push(card(view, spec, 'projects', 'made'));
      blocks.push(
        view.projects.length
          ? projectsTable(view, ['PIECE', 'NOTE', 'DONE'])
          : '| NO. | PIECE | NOTE | DONE |\n| :---: | :--- | :--- | :--- |\n| — | Nothing printed yet | — | — |',
      );
      blocks.push('## 03 / TOOLS');
      blocks.push(card(view, spec, 'stack', 'tools'));
      blocks.push(skills || 'No tools listed.');
      blocks.push('## 04 / SIGNAL');
      if (status.length) {
        blocks.push(['| TAG | LINE |', '| :--- | :--- |', ...status.map(([l, v]) => `| **${l}** | ${mdInline(v)} |`)].join('\n'));
      } else {
        blocks.push('| TAG | LINE |\n| :--- | :--- |\n| **STATUS** | Still making things |');
      }
      blocks.push(stats || 'No stats yet.');
      blocks.push('## 05 / FIND ME');
      blocks.push(card(view, spec, 'connect', 'find-me'));
      blocks.push(contacts || `@${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`<p><strong>${mdInline(view.closing)}</strong></p>`);
      break;
    }

    case 'minimal': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      blocks.push('## About');
      blocks.push(card(view, spec, 'about', 'about'));
      if (view.bio) blocks.push(mdInline(view.bio));
      blocks.push('## Selected work');
      blocks.push(card(view, spec, 'projects', 'work'));
      blocks.push(
        view.projects.length
          ? projectsTable(view, ['PROJECT', 'DESCRIPTION', 'PROGRESS'])
          : '| # | PROJECT | DESCRIPTION | PROGRESS |\n| :---: | :--- | :--- | :--- |\n| — | No projects yet | — | — |',
      );
      blocks.push('## Stack');
      blocks.push(card(view, spec, 'stack', 'stack'));
      blocks.push(skills || 'No skills listed.');
      blocks.push('## Status');
      if (status.length) {
        blocks.push(['| | |', '| :--- | :--- |', ...status.map(([l, v]) => `| ${l} | ${mdInline(v)} |`)].join('\n'));
      } else {
        blocks.push('| | |\n| :--- | :--- |\n| STATUS | Available |');
      }
      blocks.push('## GitHub');
      blocks.push(stats || 'Add a GitHub username to show stats.');
      blocks.push('## Elsewhere');
      blocks.push(card(view, spec, 'connect', 'connect'));
      blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`*${mdInline(view.closing)}*`);
      break;
    }

    case 'resume': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## PROFILE');
          blocks.push(card(view, spec, 'about', 'profile'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push(keyValueTable(['FIELD', 'DETAIL'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
          ]));
          blocks.push('## EXPERIENCE & SELECTED WORK');
          blocks.push(card(view, spec, 'projects', 'work'));
          blocks.push(view.projects.length ? projectsTable(view, ['PROJECT', 'IMPACT', 'PROGRESS']) : '- No projects yet.');
          blocks.push('## CORE SKILLS');
          blocks.push(card(view, spec, 'stack', 'skills'));
          blocks.push(skills || 'No skills listed.');
          blocks.push('## AVAILABILITY');
          blocks.push(statusTable(view, ['AVAILABILITY', 'DETAIL']));
          blocks.push('## PROOF');
          blocks.push(stats || 'Add a GitHub username to show proof.');
          blocks.push('## CONTACT');
          blocks.push(card(view, spec, 'connect', 'contact'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## AT A GLANCE');
          blocks.push(card(view, spec, 'about', 'profile'));
          blocks.push(keyValueTable(['FIELD', 'VALUE'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## IMPACT');
          blocks.push(card(view, spec, 'projects', 'impact'));
          blocks.push(projectList(view));
          blocks.push('## COMPETENCIES');
          blocks.push(card(view, spec, 'stack', 'competencies'));
          blocks.push(skills || 'No skills listed.');
          blocks.push('## REFERENCES');
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push(card(view, spec, 'connect', 'references'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          blocks.push('## PROOF');
          blocks.push(stats || 'Add a GitHub username to show proof.');
          break;
        case 2:
          blocks.push('## 01 / SUMMARY');
          blocks.push(card(view, spec, 'about', 'summary'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## 02 / SELECTED WORK');
          blocks.push(card(view, spec, 'projects', 'work'));
          blocks.push(view.projects.length ? projectsTable(view, ['ROLE', 'OUTCOME', 'PROGRESS']) : '- No projects yet.');
          blocks.push('## 03 / TOOLKIT');
          blocks.push(card(view, spec, 'stack', 'toolkit'));
          blocks.push(skills || 'No skills listed.');
          blocks.push('## 04 / CURRENT FOCUS');
          blocks.push(statusList(view));
          blocks.push('## 05 / PROOF');
          blocks.push(stats || 'Add a GitHub username to show proof.');
          blocks.push('## 06 / CONTACT');
          blocks.push(card(view, spec, 'connect', 'contact'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## PROFILE CARD');
          blocks.push(card(view, spec, 'about', 'profile'));
          blocks.push(keyValueTable(['DETAIL', 'VALUE'], [
            ['BIO', view.bio ? mdInline(view.bio) : ''],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## WORK INDEX');
          blocks.push(card(view, spec, 'projects', 'work'));
          blocks.push(view.projects.length ? projectsTable(view, ['PROJECT', 'NOTE', 'DONE']) : '- No projects yet.');
          blocks.push('## SKILLS INDEX');
          blocks.push(card(view, spec, 'stack', 'skills'));
          blocks.push(skills || 'No skills listed.');
          blocks.push('## PROOF');
          blocks.push(stats || 'Add a GitHub username to show proof.');
          blocks.push('## CONTACT');
          blocks.push(card(view, spec, 'connect', 'contact'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'dashboard': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## LIVE METRICS');
          blocks.push(stats || 'Add a GitHub username to load metrics.');
          blocks.push('## STATUS BOARD');
          blocks.push(statusTable(view, ['STAGE', 'SIGNAL']));
          blocks.push('## ACTIVE SYSTEMS');
          blocks.push(card(view, spec, 'projects', 'systems'));
          blocks.push(view.projects.length ? projectsTable(view, ['SYSTEM', 'FUNCTION', 'HEALTH']) : '- No active systems yet.');
          blocks.push('## OPERATOR');
          blocks.push(card(view, spec, 'about', 'operator'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## STACK');
          blocks.push(card(view, spec, 'stack', 'stack'));
          blocks.push(skills || 'No stack listed.');
          blocks.push('## CHANNELS');
          blocks.push(card(view, spec, 'connect', 'channels'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## BUILDS');
          blocks.push(card(view, spec, 'projects', 'builds'));
          blocks.push(view.projects.length ? projectsTable(view, ['BUILD', 'WHAT IT DOES', 'PROGRESS']) : '- No builds yet.');
          blocks.push('## SCOREBOARD');
          blocks.push(stats || 'Add a GitHub username to load the scoreboard.');
          blocks.push('## OPERATOR');
          blocks.push(card(view, spec, 'about', 'operator'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## STATUS FEED');
          blocks.push(statusList(view));
          blocks.push('## TOOLS');
          blocks.push(card(view, spec, 'stack', 'tools'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## CONTACT');
          blocks.push(card(view, spec, 'connect', 'contact'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## KEY SIGNALS');
          blocks.push(card(view, spec, 'about', 'signals'));
          blocks.push(keyValueTable(['SIGNAL', 'VALUE'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
          ]));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## LIVE BUILDS');
          blocks.push(card(view, spec, 'projects', 'builds'));
          blocks.push(projectList(view));
          blocks.push('## ON DECK');
          blocks.push(statusList(view));
          blocks.push('## STACK');
          blocks.push(card(view, spec, 'stack', 'stack'));
          blocks.push(skills || 'No stack listed.');
          blocks.push('## READOUT');
          blocks.push(stats || 'Add a GitHub username to show the readout.');
          blocks.push('## LINKS');
          blocks.push(card(view, spec, 'connect', 'links'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## PROFILE');
          blocks.push(card(view, spec, 'about', 'profile'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## ACTIVITY');
          blocks.push(stats || 'Add a GitHub username to show activity.');
          blocks.push('## OUTPUT');
          blocks.push(card(view, spec, 'projects', 'output'));
          blocks.push(view.projects.length ? projectsTable(view, ['OUTPUT', 'PURPOSE', 'PROGRESS']) : '- No output yet.');
          blocks.push('## STATUS FEED');
          blocks.push(statusList(view));
          blocks.push('## TOOLS');
          blocks.push(card(view, spec, 'stack', 'tools'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## CONTACT');
          blocks.push(card(view, spec, 'connect', 'contact'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'magazine': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push(`## ISSUE 01 · ${mdInline(view.name || view.displayName)}`);
          blocks.push(card(view, spec, 'about', 'cover'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## FEATURES');
          blocks.push(card(view, spec, 'projects', 'features'));
          blocks.push(view.projects.length ? projectsTable(view, ['FEATURE', 'SUMMARY', 'PROGRESS']) : '- No features yet.');
          blocks.push('## THE MAKER');
          blocks.push(card(view, spec, 'stack', 'maker'));
          blocks.push(skills || 'No skills listed.');
          blocks.push('## IN THIS ISSUE');
          blocks.push(statusList(view));
          blocks.push('## BY THE NUMBERS');
          blocks.push(stats || 'Add a GitHub username to show numbers.');
          blocks.push('## SUBSCRIBE');
          blocks.push(card(view, spec, 'connect', 'subscribe'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## QUICK FACTS');
          blocks.push(keyValueTable(['QUESTION', 'ANSWER'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## THE INTERVIEW');
          blocks.push('### Q: Who are you?');
          blocks.push(card(view, spec, 'about', 'portrait'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('### Q: What are you building?');
          blocks.push(card(view, spec, 'projects', 'features'));
          blocks.push(projectList(view));
          blocks.push('### Q: What is in your toolkit?');
          blocks.push(card(view, spec, 'stack', 'toolkit'));
          blocks.push(skills || 'No skills listed.');
          blocks.push('### Q: What comes next?');
          blocks.push(statusList(view));
          blocks.push(stats || 'Add a GitHub username to show numbers.');
          blocks.push('### Q: Where do we find you?');
          blocks.push(card(view, spec, 'connect', 'contact'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## CONTENTS');
          blocks.push('- **01** — The feature\n- **02** — Selected works\n- **03** — Voices and dates\n- **04** — Tools of the trade\n- **05** — Contributors');
          blocks.push('## 01 / THE FEATURE');
          blocks.push(card(view, spec, 'about', 'feature'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## 02 / SELECTED WORKS');
          blocks.push(card(view, spec, 'projects', 'works'));
          blocks.push(view.projects.length ? projectsTable(view, ['WORK', 'NOTE', 'PROGRESS']) : '- No works yet.');
          blocks.push('## 03 / VOICES AND DATES');
          blocks.push(statusList(view));
          blocks.push(stats || 'Add a GitHub username to show numbers.');
          blocks.push('## 04 / TOOLS OF THE TRADE');
          blocks.push(card(view, spec, 'stack', 'tools'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## 05 / CONTRIBUTORS');
          blocks.push(card(view, spec, 'connect', 'contributors'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## PLATE I — THE MAKER');
          blocks.push(card(view, spec, 'about', 'plate one'));
          if (view.bio) blocks.push(`*${mdInline(view.bio)}*`);
          blocks.push('## PLATE II — THE WORK');
          blocks.push(card(view, spec, 'projects', 'plate two'));
          blocks.push(view.projects.length ? projectsTable(view, ['FRAME', 'CAPTION', 'PROGRESS']) : '- No frames yet.');
          blocks.push('## PLATE III — THE KIT');
          blocks.push(card(view, spec, 'stack', 'plate three'));
          blocks.push(skills || 'No kit listed.');
          blocks.push('## PLATE IV — THE DATES');
          blocks.push(statusTable(view, ['PLATE', 'NOTE']));
          blocks.push('## PLATE V — THE PROOF');
          blocks.push(stats || 'Add a GitHub username to show proof.');
          blocks.push('## PLATE VI — THE STUDIO');
          blocks.push(card(view, spec, 'connect', 'plate six'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'ticket': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## BOARDING PASS');
          blocks.push(card(view, spec, 'about', 'passenger'));
          blocks.push([
            '| PASSENGER | FROM | TO | SEAT | GATE |',
            '| :--- | :--- | :--- | :---: | :--- |',
            `| **${mdInline(view.name || view.displayName)}** | ${view.role ? mdInline(view.role) : '—'} | ${view.now ? mdInline(view.now) : '—'} | \`${mdInline(handle(view))}\` | ${view.openTo ? mdInline(view.openTo) : '—'} |`,
          ].join('\n'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## ITINERARY');
          blocks.push(card(view, spec, 'projects', 'itinerary'));
          blocks.push(view.projects.length ? projectsTable(view, ['STOP', 'DETAIL', 'PROGRESS']) : '- No stops yet.');
          blocks.push('## BAGGAGE');
          blocks.push(card(view, spec, 'stack', 'baggage'));
          blocks.push(skills || 'No baggage listed.');
          blocks.push('## NEXT DEPARTURE');
          if (view.next) blocks.push(`**NEXT:** ${mdInline(view.next)}`);
          blocks.push('## FLIGHT STATUS');
          blocks.push(stats || 'Add a GitHub username to show flight status.');
          blocks.push('## BOARDING DESK');
          blocks.push(card(view, spec, 'connect', 'desk'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push(`## ADMIT ONE · @${mdInline(handle(view))}`);
          blocks.push('## LINEUP');
          blocks.push(card(view, spec, 'projects', 'lineup'));
          blocks.push(projectList(view));
          blocks.push('## CREDENTIALS');
          blocks.push(card(view, spec, 'about', 'credentials'));
          if (view.bio) blocks.push(`${mdInline(view.bio)}`);
          blocks.push('## CREW');
          blocks.push(card(view, spec, 'stack', 'crew'));
          blocks.push(skills || 'No crew listed.');
          blocks.push('## SHOW TIMES');
          blocks.push(statusTable(view, ['TIME', 'SHOW']));
          blocks.push('## PERFORMANCE');
          blocks.push(stats || 'Add a GitHub username to show performance.');
          blocks.push('## ALL ACCESS');
          blocks.push(card(view, spec, 'connect', 'access'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## PROGRAMME');
          blocks.push(card(view, spec, 'about', 'concert'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push(card(view, spec, 'projects', 'programme'));
          blocks.push(view.projects.length ? projectsTable(view, ['ACT', 'SET', 'PROGRESS']) : '- No acts yet.');
          blocks.push('## ARTIST');
          blocks.push(identityLine(view));
          blocks.push('## DAY SHEET');
          blocks.push(statusList(view));
          blocks.push('## CREW PASS');
          blocks.push(card(view, spec, 'stack', 'crew'));
          blocks.push(skills || 'No crew listed.');
          blocks.push('## BOX OFFICE');
          blocks.push(stats || 'Add a GitHub username to show numbers.');
          blocks.push('## AFTER SHOW');
          blocks.push(card(view, spec, 'connect', 'after-show'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## DAY ONE');
          blocks.push(card(view, spec, 'about', 'day one'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## DAY TWO');
          blocks.push(card(view, spec, 'projects', 'day two'));
          blocks.push(projectList(view));
          blocks.push('## ALL ACCESS');
          blocks.push(card(view, spec, 'stack', 'access'));
          blocks.push(skills || 'No skills listed.');
          blocks.push('## GATES');
          blocks.push(statusTable(view, ['GATE', 'TIME']));
          blocks.push('## WRISTBAND');
          blocks.push(stats || 'Add a GitHub username to show wristband data.');
          blocks.push('## EXIT');
          blocks.push(card(view, spec, 'connect', 'exit'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'atlas': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## COORDINATES');
          blocks.push(keyValueTable(['MARK', 'VALUE'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
          ]));
          blocks.push('## FIELD NOTES');
          blocks.push(card(view, spec, 'about', 'field notes'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## SPECIMENS');
          blocks.push(card(view, spec, 'projects', 'specimens'));
          blocks.push(view.projects.length ? projectsTable(view, ['SPECIMEN', 'NOTES', 'PROGRESS']) : '- No specimens yet.');
          blocks.push('## FIELD KIT');
          blocks.push(card(view, spec, 'stack', 'field kit'));
          blocks.push(skills || 'No kit listed.');
          blocks.push('## CONDITIONS');
          blocks.push(statusList(view));
          blocks.push('## SURVEY');
          blocks.push(stats || 'Add a GitHub username to show survey data.');
          blocks.push('## TRAILHEAD');
          blocks.push(card(view, spec, 'connect', 'trailhead'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## EXPEDITION LOG');
          blocks.push(card(view, spec, 'about', 'base camp'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push(card(view, spec, 'projects', 'log'));
          blocks.push(projectList(view));
          blocks.push('## PACK');
          blocks.push(card(view, spec, 'stack', 'pack'));
          blocks.push(skills || 'No pack listed.');
          blocks.push('## FORECAST');
          blocks.push(statusTable(view, ['DAY', 'FORECAST']));
          blocks.push('## ALTITUDE');
          blocks.push(stats || 'Add a GitHub username to show altitude.');
          blocks.push('## RETURN ADDRESS');
          blocks.push(card(view, spec, 'connect', 'return'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## PLACES');
          blocks.push(card(view, spec, 'projects', 'routes'));
          blocks.push(view.projects.length ? projectsTable(view, ['ROUTE', 'NOTES', 'PROGRESS']) : '- No routes yet.');
          blocks.push('## FIELD NOTES');
          blocks.push(card(view, spec, 'about', 'notes'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## LEGEND');
          blocks.push(statusTable(view, ['MARK', 'MEANING']));
          blocks.push('## KIT');
          blocks.push(card(view, spec, 'stack', 'kit'));
          blocks.push(skills || 'No kit listed.');
          blocks.push('## ELEVATION');
          blocks.push(stats || 'Add a GitHub username to show elevation.');
          blocks.push('## TRAILHEAD');
          blocks.push(card(view, spec, 'connect', 'trailhead'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## MAP LEGEND');
          blocks.push(card(view, spec, 'about', 'legend'));
          blocks.push(keyValueTable(['MARK', 'MEANING'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['BIO', view.bio ? mdInline(view.bio) : ''],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## ROUTES');
          blocks.push(card(view, spec, 'projects', 'routes'));
          blocks.push(view.projects.length ? projectsTable(view, ['ROUTE', 'TERRAIN', 'PROGRESS']) : '- No routes yet.');
          blocks.push('## ELEVATION');
          blocks.push(stats || 'Add a GitHub username to show elevation.');
          blocks.push('## KIT');
          blocks.push(card(view, spec, 'stack', 'kit'));
          blocks.push(skills || 'No kit listed.');
          blocks.push('## TRAILHEAD');
          blocks.push(card(view, spec, 'connect', 'trailhead'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'newspaper': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push(`## THE DAILY BUILD · @${mdInline(handle(view))}`);
          blocks.push(`**${mdInline(view.name || view.displayName)}** — ${view.role ? mdInline(view.role) : 'Editor'}`);
          blocks.push(card(view, spec, 'about', 'editor'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## TOP STORIES');
          blocks.push(card(view, spec, 'projects', 'top stories'));
          blocks.push(view.projects.length ? projectsTable(view, ['STORY', 'SUMMARY', 'PROGRESS']) : '- No stories yet.');
          blocks.push('## CLASSIFIEDS');
          blocks.push(card(view, spec, 'stack', 'classifieds'));
          blocks.push(skills || 'No listings.');
          blocks.push(statusList(view));
          blocks.push('## MARKET REPORT');
          blocks.push(stats || 'Add a GitHub username to show the report.');
          blocks.push('## NEWSROOM');
          blocks.push(card(view, spec, 'connect', 'newsroom'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## EXTRA! EXTRA!');
          blocks.push(card(view, spec, 'about', 'front page'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## LATE STORIES');
          blocks.push(card(view, spec, 'projects', 'late stories'));
          blocks.push(projectList(view));
          blocks.push('## BULLETIN');
          blocks.push(statusTable(view, ['BULLETIN', 'DETAIL']));
          blocks.push('## THE DESK');
          blocks.push(card(view, spec, 'stack', 'desk'));
          blocks.push(skills || 'No listings.');
          blocks.push('## CIRCULATION');
          blocks.push(stats || 'Add a GitHub username to show circulation.');
          blocks.push('## LETTERS');
          blocks.push(card(view, spec, 'connect', 'letters'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push("## EDITOR'S COLUMN");
          blocks.push(card(view, spec, 'about', 'column'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## DISPATCHES');
          blocks.push(card(view, spec, 'projects', 'dispatches'));
          blocks.push(view.projects.length ? projectsTable(view, ['DISPATCH', 'LEDE', 'PROGRESS']) : '- No dispatches yet.');
          blocks.push('## INDEX');
          blocks.push(statusList(view));
          blocks.push('## MASTHEAD');
          blocks.push(card(view, spec, 'stack', 'masthead'));
          blocks.push(skills || 'No listings.');
          blocks.push('## READERSHIP');
          blocks.push(stats || 'Add a GitHub username to show readership.');
          blocks.push('## TIPS');
          blocks.push(card(view, spec, 'connect', 'tips'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## INSIDE THIS EDITION');
          blocks.push(card(view, spec, 'about', 'edition'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push(statusTable(view, ['SECTION', 'LINE']));
          blocks.push('## FEATURE STORIES');
          blocks.push(card(view, spec, 'projects', 'feature stories'));
          blocks.push(view.projects.length ? projectsTable(view, ['STORY', 'LEDE', 'PROGRESS']) : '- No stories yet.');
          blocks.push('## THE ARCHIVE');
          blocks.push(card(view, spec, 'stack', 'archive'));
          blocks.push(skills || 'No listings.');
          blocks.push('## READERSHIP');
          blocks.push(stats || 'Add a GitHub username to show readership.');
          blocks.push('## LETTERS TO THE EDITOR');
          blocks.push(card(view, spec, 'connect', 'letters'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'signal': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## FREQUENCY DIAL');
          blocks.push(card(view, spec, 'about', 'broadcast'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push(keyValueTable(['DIAL', 'SIGNAL'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
          ]));
          blocks.push('## PROGRAMMING');
          blocks.push(card(view, spec, 'projects', 'programming'));
          blocks.push(view.projects.length ? projectsTable(view, ['SLOT', 'PROGRAMME', 'PROGRESS']) : '- No programmes yet.');
          blocks.push('## EQUIPMENT');
          blocks.push(card(view, spec, 'stack', 'equipment'));
          blocks.push(skills || 'No equipment listed.');
          blocks.push('## SCHEDULE');
          blocks.push(statusList(view));
          blocks.push('## SIGNAL STRENGTH');
          blocks.push(stats || 'Add a GitHub username to show signal strength.');
          blocks.push('## TUNE IN');
          blocks.push(card(view, spec, 'connect', 'tune in'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push(`## ON AIR · @${mdInline(handle(view))}`);
          blocks.push('## PLAYLIST');
          blocks.push(card(view, spec, 'projects', 'playlist'));
          blocks.push(projectList(view));
          blocks.push('## HOST');
          blocks.push(card(view, spec, 'about', 'host'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## GEAR');
          blocks.push(card(view, spec, 'stack', 'gear'));
          blocks.push(skills || 'No gear listed.');
          blocks.push('## NEXT SLOTS');
          blocks.push(statusTable(view, ['SLOT', 'NOTE']));
          blocks.push('## RATINGS');
          blocks.push(stats || 'Add a GitHub username to show ratings.');
          blocks.push('## REQUEST LINE');
          blocks.push(card(view, spec, 'connect', 'request line'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## BROADCAST SCHEDULE');
          blocks.push(card(view, spec, 'projects', 'schedule'));
          blocks.push(view.projects.length ? projectsTable(view, ['TIME', 'SHOW', 'PROGRESS']) : '- No shows yet.');
          blocks.push('## HOST NOTES');
          blocks.push(card(view, spec, 'about', 'host notes'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## SIGNAL STRENGTH');
          blocks.push(stats || 'Add a GitHub username to show signal strength.');
          blocks.push('## STATION NEWS');
          blocks.push(statusList(view));
          blocks.push('## TRANSMITTERS');
          blocks.push(card(view, spec, 'stack', 'transmitters'));
          blocks.push(skills || 'No transmitters listed.');
          blocks.push('## CHANNELS');
          blocks.push(card(view, spec, 'connect', 'channels'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## ON-AIR NOTES');
          blocks.push(card(view, spec, 'about', 'on-air notes'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## TRANSMISSIONS');
          blocks.push(card(view, spec, 'projects', 'transmissions'));
          blocks.push(view.projects.length ? projectsTable(view, ['TRANSMISSION', 'NOTE', 'PROGRESS']) : '- No transmissions yet.');
          blocks.push('## SIGNAL STRENGTH');
          blocks.push(stats || 'Add a GitHub username to show signal strength.');
          blocks.push('## WEATHER REPORT');
          blocks.push(statusList(view));
          blocks.push('## FIELD KIT');
          blocks.push(card(view, spec, 'stack', 'field kit'));
          blocks.push(skills || 'No kit listed.');
          blocks.push('## CHANNELS');
          blocks.push(card(view, spec, 'connect', 'channels'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'arcana': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## THE SPREAD');
          blocks.push(card(view, spec, 'about', 'the spread'));
          blocks.push(keyValueTable(['CARD', 'MEANING'], [
            ['SELF', `**${mdInline(view.name || view.displayName)}**${view.role ? ` — ${mdInline(view.role)}` : ''}`],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## THE QUESTS');
          blocks.push(card(view, spec, 'projects', 'quests'));
          blocks.push(view.projects.length ? projectsTable(view, ['CARD', 'READING', 'PROGRESS']) : '- No cards yet.');
          blocks.push('## THE TOOLS');
          blocks.push(card(view, spec, 'stack', 'tools'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## THE SIGNS');
          blocks.push(statusTable(view, ['PLANET', 'SIGN']));
          blocks.push('## THE ORACLE');
          blocks.push(stats || 'Add a GitHub username to read the oracle.');
          blocks.push('## THE READER');
          blocks.push(card(view, spec, 'connect', 'reader'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## PAST');
          blocks.push(card(view, spec, 'about', 'past'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## PRESENT');
          blocks.push(card(view, spec, 'projects', 'present'));
          blocks.push(projectList(view));
          blocks.push('## THE DECK');
          blocks.push(keyValueTable(['CARD', 'NOTE'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## SIGILS');
          blocks.push(card(view, spec, 'stack', 'sigils'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## THE SPREAD');
          blocks.push(stats || 'Add a GitHub username to read the spread.');
          blocks.push('## SEEK THE READER');
          blocks.push(card(view, spec, 'connect', 'seeker'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## CARD INDEX');
          blocks.push(card(view, spec, 'projects', 'card index'));
          blocks.push(view.projects.length ? projectsTable(view, ['NO.', 'CARD', 'PROGRESS']) : '- No cards yet.');
          blocks.push('## THE ORACLE');
          blocks.push(card(view, spec, 'about', 'oracle'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## SYMBOLS');
          blocks.push(statusTable(view, ['SYMBOL', 'MEANING']));
          blocks.push('## CHALICES');
          blocks.push(card(view, spec, 'stack', 'chalices'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## THE TABLE');
          blocks.push(stats || 'Add a GitHub username to read the table.');
          blocks.push('## DRAW A CARD');
          blocks.push(card(view, spec, 'connect', 'draw'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## DRAW OF THE DAY');
          blocks.push(card(view, spec, 'about', 'daily draw'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## THE CARDS');
          blocks.push(card(view, spec, 'projects', 'cards'));
          blocks.push(projectList(view));
          blocks.push('## CORRESPONDENCE');
          blocks.push(keyValueTable(['PLANET', 'SIGN'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## TALISMANS');
          blocks.push(card(view, spec, 'stack', 'talismans'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## THE READING');
          blocks.push(stats || 'Add a GitHub username to read the signs.');
          blocks.push('## ASK THE CARDS');
          blocks.push(card(view, spec, 'connect', 'ask'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'lab': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## HYPOTHESIS');
          blocks.push(card(view, spec, 'about', 'hypothesis'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## EXPERIMENT LOG');
          blocks.push(card(view, spec, 'projects', 'experiment log'));
          blocks.push(view.projects.length ? projectsTable(view, ['EXP', 'METHOD', 'PROGRESS']) : '- No experiments yet.');
          blocks.push('## MATERIALS');
          blocks.push(card(view, spec, 'stack', 'materials'));
          blocks.push(skills || 'No materials listed.');
          blocks.push('## OBSERVATIONS');
          blocks.push(statusTable(view, ['STAGE', 'OBSERVATION']));
          blocks.push('## RESULTS');
          blocks.push(stats || 'Add a GitHub username to show results.');
          blocks.push('## LAB DESK');
          blocks.push(card(view, spec, 'connect', 'lab desk'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## ABSTRACT');
          blocks.push(card(view, spec, 'about', 'abstract'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## DATA TABLE');
          blocks.push(keyValueTable(['FIELD', 'READING'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## TRIALS');
          blocks.push(card(view, spec, 'projects', 'trials'));
          blocks.push(projectList(view));
          blocks.push('## APPARATUS');
          blocks.push(card(view, spec, 'stack', 'apparatus'));
          blocks.push(skills || 'No apparatus listed.');
          blocks.push('## PEER REVIEW');
          blocks.push(stats || 'Add a GitHub username to show peer review.');
          blocks.push('## CORRESPONDENCE');
          blocks.push(card(view, spec, 'connect', 'correspondence'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## METHODS');
          blocks.push(card(view, spec, 'projects', 'methods'));
          blocks.push(view.projects.length ? projectsTable(view, ['PROTOCOL', 'NOTES', 'PROGRESS']) : '- No protocols yet.');
          blocks.push('## SAMPLE');
          blocks.push(card(view, spec, 'about', 'sample'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## CONTROL');
          blocks.push(statusList(view));
          blocks.push('## REAGENTS');
          blocks.push(card(view, spec, 'stack', 'reagents'));
          blocks.push(skills || 'No reagents listed.');
          blocks.push('## OUTPUT');
          blocks.push(stats || 'Add a GitHub username to show output.');
          blocks.push('## SIGN-OFF');
          blocks.push(card(view, spec, 'connect', 'sign off'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## QUESTION');
          blocks.push(card(view, spec, 'about', 'question'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## MEASUREMENTS');
          blocks.push(keyValueTable(['MEASURE', 'VALUE'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## TRIAL RESULTS');
          blocks.push(card(view, spec, 'projects', 'trial results'));
          blocks.push(view.projects.length ? projectsTable(view, ['TRIAL', 'FINDING', 'PROGRESS']) : '- No trials yet.');
          blocks.push('## CONCLUSIONS');
          blocks.push(statusList(view));
          blocks.push('## EQUIPMENT');
          blocks.push(card(view, spec, 'stack', 'equipment'));
          blocks.push(skills || 'No equipment listed.');
          blocks.push('## READOUT');
          blocks.push(stats || 'Add a GitHub username to show the readout.');
          blocks.push('## CONTACT LAB');
          blocks.push(card(view, spec, 'connect', 'contact lab'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'recipe': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## INGREDIENTS');
          blocks.push(card(view, spec, 'about', 'ingredients'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## PREP');
          blocks.push(keyValueTable(['ITEM', 'DETAIL'], [
            ['CHEF', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
          ]));
          blocks.push('## METHOD');
          blocks.push(card(view, spec, 'projects', 'method'));
          blocks.push(view.projects.length ? projectsTable(view, ['STEP', 'ACTION', 'PROGRESS']) : '- No steps yet.');
          blocks.push('## GARNISH');
          blocks.push(card(view, spec, 'stack', 'garnish'));
          blocks.push(skills || 'No garnish listed.');
          blocks.push('## SERVING');
          blocks.push(statusTable(view, ['COURSE', 'NOTE']));
          blocks.push('## NUTRITION');
          blocks.push(stats || 'Add a GitHub username to show nutrition.');
          blocks.push('## SAY CHEERS');
          blocks.push(card(view, spec, 'connect', 'cheers'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push("## TODAY'S SPECIAL");
          blocks.push(card(view, spec, 'about', 'special'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## RECIPE CARD');
          blocks.push(keyValueTable(['FIELD', 'VALUE'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## COOKING STEPS');
          blocks.push(card(view, spec, 'projects', 'steps'));
          blocks.push(projectList(view));
          blocks.push('## PANTRY');
          blocks.push(card(view, spec, 'stack', 'pantry'));
          blocks.push(skills || 'No pantry listed.');
          blocks.push('## TASTE TEST');
          blocks.push(stats || 'Add a GitHub username to show the taste test.');
          blocks.push('## TABLE BOOKING');
          blocks.push(card(view, spec, 'connect', 'booking'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push("## CHEF'S NOTES");
          blocks.push(card(view, spec, 'about', 'chef notes'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## COOK ALONG');
          blocks.push(card(view, spec, 'projects', 'cook along'));
          blocks.push(view.projects.length ? projectsTable(view, ['DISH', 'FLAVOUR', 'PROGRESS']) : '- No dishes yet.');
          blocks.push('## SPICE RACK');
          blocks.push(card(view, spec, 'stack', 'spice rack'));
          blocks.push(skills || 'No spices listed.');
          blocks.push('## PLATING');
          blocks.push(statusList(view));
          blocks.push('## REVIEWS');
          blocks.push(stats || 'Add a GitHub username to show reviews.');
          blocks.push('## SERVICE');
          blocks.push(card(view, spec, 'connect', 'service'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## THE MENU');
          blocks.push(card(view, spec, 'projects', 'menu'));
          blocks.push(view.projects.length ? projectsTable(view, ['COURSE', 'DESCRIPTION', 'PROGRESS']) : '- No courses yet.');
          blocks.push('## HOUSE SPECIAL');
          blocks.push(card(view, spec, 'about', 'house special'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## KITCHEN CREW');
          blocks.push(card(view, spec, 'stack', 'kitchen crew'));
          blocks.push(skills || 'No crew listed.');
          blocks.push('## SERVICE NOTES');
          blocks.push(statusTable(view, ['SERVICE', 'NOTE']));
          blocks.push('## GUEST BOOK');
          blocks.push(stats || 'Add a GitHub username to show the guest book.');
          blocks.push('## RESERVATIONS');
          blocks.push(card(view, spec, 'connect', 'reservations'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'dojo': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## THE WAY');
          blocks.push(card(view, spec, 'about', 'the way'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## KATA');
          blocks.push(card(view, spec, 'projects', 'kata'));
          blocks.push(view.projects.length ? projectsTable(view, ['KATA', 'LESSON', 'PROGRESS']) : '- No kata yet.');
          blocks.push('## WEAPONS');
          blocks.push(card(view, spec, 'stack', 'weapons'));
          blocks.push(skills || 'No weapons listed.');
          blocks.push('## BELTS');
          blocks.push(statusTable(view, ['BELT', 'SIGN']));
          blocks.push('## TOURNAMENT RECORD');
          blocks.push(stats || 'Add a GitHub username to show the record.');
          blocks.push('## THE GATE');
          blocks.push(card(view, spec, 'connect', 'gate'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## TRAINING LOG');
          blocks.push(card(view, spec, 'about', 'training log'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## FORMS');
          blocks.push(card(view, spec, 'projects', 'forms'));
          blocks.push(projectList(view));
          blocks.push('## DOJO ROLL');
          blocks.push(keyValueTable(['FIELD', 'NOTE'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## SCROLLS');
          blocks.push(card(view, spec, 'stack', 'scrolls'));
          blocks.push(skills || 'No scrolls listed.');
          blocks.push('## RANK');
          blocks.push(stats || 'Add a GitHub username to show rank.');
          blocks.push('## SENSEI');
          blocks.push(card(view, spec, 'connect', 'sensei'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## DOJO RULES');
          blocks.push(keyValueTable(['RULE', 'DETAIL'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## STUDENT WORK');
          blocks.push(card(view, spec, 'projects', 'student work'));
          blocks.push(view.projects.length ? projectsTable(view, ['FORM', 'PRACTICE', 'PROGRESS']) : '- No forms yet.');
          blocks.push('## THE SENSEI');
          blocks.push(card(view, spec, 'about', 'sensei'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## TOOLS OF THE TRADE');
          blocks.push(card(view, spec, 'stack', 'tools'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## MATCHES');
          blocks.push(stats || 'Add a GitHub username to show matches.');
          blocks.push('## BOW IN');
          blocks.push(card(view, spec, 'connect', 'bow in'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## MORNING PRACTICE');
          blocks.push(card(view, spec, 'projects', 'morning practice'));
          blocks.push(view.projects.length ? projectsTable(view, ['DRILL', 'FOCUS', 'PROGRESS']) : '- No drills yet.');
          blocks.push('## THE PATH');
          blocks.push(card(view, spec, 'about', 'the path'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## BELT RANK');
          blocks.push(statusTable(view, ['RANK', 'NOTE']));
          blocks.push('## TRAINING GEAR');
          blocks.push(card(view, spec, 'stack', 'training gear'));
          blocks.push(skills || 'No gear listed.');
          blocks.push('## HALL OF RECORDS');
          blocks.push(stats || 'Add a GitHub username to show the records.');
          blocks.push('## JOIN THE DOJO');
          blocks.push(card(view, spec, 'connect', 'join'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'harbor': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push("## CAPTAIN'S LOG");
          blocks.push(card(view, spec, 'about', 'captain log'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## MANIFEST');
          blocks.push(card(view, spec, 'projects', 'manifest'));
          blocks.push(view.projects.length ? projectsTable(view, ['CARGO', 'DESTINATION', 'PROGRESS']) : '- No cargo yet.');
          blocks.push('## SHIP & CREW');
          blocks.push(card(view, spec, 'stack', 'ship and crew'));
          blocks.push(skills || 'No crew listed.');
          blocks.push('## COURSE');
          blocks.push(statusTable(view, ['LEG', 'COURSE']));
          blocks.push('## CARGO VALUE');
          blocks.push(stats || 'Add a GitHub username to show cargo value.');
          blocks.push('## HARBOR DESK');
          blocks.push(card(view, spec, 'connect', 'harbor desk'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push("## SHIP'S PAPERS");
          blocks.push(keyValueTable(['PAPER', 'DETAIL'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## ROUTE');
          blocks.push(card(view, spec, 'projects', 'route'));
          blocks.push(projectList(view));
          blocks.push('## DECK HANDS');
          blocks.push(card(view, spec, 'about', 'deck hands'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## BEACON');
          blocks.push(card(view, spec, 'stack', 'beacon'));
          blocks.push(skills || 'No hands listed.');
          blocks.push('## PORT AUTHORITY');
          blocks.push(stats || 'Add a GitHub username to show the beacon.');
          blocks.push('## SIGNAL FLAGS');
          blocks.push(card(view, spec, 'connect', 'signal flags'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## THE VOYAGE');
          blocks.push(card(view, spec, 'about', 'voyage'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## PORTS OF CALL');
          blocks.push(card(view, spec, 'projects', 'ports of call'));
          blocks.push(view.projects.length ? projectsTable(view, ['PORT', 'NOTE', 'PROGRESS']) : '- No ports yet.');
          blocks.push('## NAVIGATION');
          blocks.push(statusTable(view, ['MARK', 'BEARING']));
          blocks.push('## GALLEY');
          blocks.push(card(view, spec, 'stack', 'galley'));
          blocks.push(skills || 'No galley listed.');
          blocks.push('## LOG BOOK');
          blocks.push(stats || 'Add a GitHub username to show the log book.');
          blocks.push('## HARBOR MASTER');
          blocks.push(card(view, spec, 'connect', 'harbor master'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## CARGO HOLD');
          blocks.push(card(view, spec, 'projects', 'cargo hold'));
          blocks.push(view.projects.length ? projectsTable(view, ['ITEM', 'ORIGIN', 'PROGRESS']) : '- No cargo yet.');
          blocks.push('## MAP ROOM');
          blocks.push(card(view, spec, 'about', 'map room'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## TIDE TABLE');
          blocks.push(statusTable(view, ['TIDE', 'TIME']));
          blocks.push('## PROVISIONS');
          blocks.push(card(view, spec, 'stack', 'provisions'));
          blocks.push(skills || 'No provisions listed.');
          blocks.push('## CHART READOUT');
          blocks.push(stats || 'Add a GitHub username to show the readout.');
          blocks.push('## HARBOR DESK');
          blocks.push(card(view, spec, 'connect', 'harbor desk'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'exhibit': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push("## CURATOR'S STATEMENT");
          blocks.push(card(view, spec, 'about', 'statement'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## ROOM I — WORKS');
          blocks.push(card(view, spec, 'projects', 'room one'));
          blocks.push(view.projects.length ? projectsTable(view, ['WORK', 'MEDIUM', 'PROGRESS']) : '- No works yet.');
          blocks.push('## ROOM II — MATERIALS');
          blocks.push(card(view, spec, 'stack', 'materials'));
          blocks.push(skills || 'No materials listed.');
          blocks.push('## OPENING HOURS');
          blocks.push(statusTable(view, ['DAY', 'HOURS']));
          blocks.push('## VISITOR NUMBERS');
          blocks.push(stats || 'Add a GitHub username to show visitor numbers.');
          blocks.push('## VISITOR DESK');
          blocks.push(card(view, spec, 'connect', 'visitor desk'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## EXHIBITION NOTES');
          blocks.push(card(view, spec, 'about', 'notes'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## PLACARDS');
          blocks.push(card(view, spec, 'projects', 'placards'));
          blocks.push(projectList(view));
          blocks.push('## WALL LABEL');
          blocks.push(keyValueTable(['LABEL', 'TEXT'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## STUDIO');
          blocks.push(card(view, spec, 'stack', 'studio'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## CATALOGUE');
          blocks.push(stats || 'Add a GitHub username to show the catalogue.');
          blocks.push('## VERNISSAGE');
          blocks.push(card(view, spec, 'connect', 'vernissage'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## WALL TEXT');
          blocks.push(keyValueTable(['WALL', 'TEXT'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## GALLERY');
          blocks.push(card(view, spec, 'projects', 'gallery'));
          blocks.push(view.projects.length ? projectsTable(view, ['PIECE', 'YEAR', 'PROGRESS']) : '- No pieces yet.');
          blocks.push('## THE ARTIST');
          blocks.push(card(view, spec, 'about', 'artist'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## MEDIUMS');
          blocks.push(card(view, spec, 'stack', 'mediums'));
          blocks.push(skills || 'No mediums listed.');
          blocks.push('## FLOOR TALK');
          blocks.push(stats || 'Add a GitHub username to show the floor talk.');
          blocks.push('## EXIT THROUGH SHOP');
          blocks.push(card(view, spec, 'connect', 'exit'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## THE COLLECTION');
          blocks.push(card(view, spec, 'projects', 'collection'));
          blocks.push(view.projects.length ? projectsTable(view, ['ROOM', 'TITLE', 'PROGRESS']) : '- No works yet.');
          blocks.push('## MEET THE ARTIST');
          blocks.push(card(view, spec, 'about', 'artist'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## PRIVATE VIEW');
          blocks.push(statusTable(view, ['VIEW', 'NOTE']));
          blocks.push('## CURATOR TOOLS');
          blocks.push(card(view, spec, 'stack', 'curator tools'));
          blocks.push(skills || 'No tools listed.');
          blocks.push('## ACQUISITIONS');
          blocks.push(stats || 'Add a GitHub username to show acquisitions.');
          blocks.push('## STUDIO DOOR');
          blocks.push(card(view, spec, 'connect', 'studio door'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'playbill': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## CAST');
          blocks.push(card(view, spec, 'about', 'cast'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## ACT I — THE WORK');
          blocks.push(card(view, spec, 'projects', 'act one'));
          blocks.push(view.projects.length ? projectsTable(view, ['SCENE', 'SYNOPSIS', 'PROGRESS']) : '- No scenes yet.');
          blocks.push('## BACKSTAGE');
          blocks.push(card(view, spec, 'stack', 'backstage'));
          blocks.push(skills || 'No crew listed.');
          blocks.push('## PERFORMANCES');
          blocks.push(statusTable(view, ['SHOW', 'TIME']));
          blocks.push('## BOX OFFICE');
          blocks.push(stats || 'Add a GitHub username to show the box office.');
          blocks.push('## WILL CALL');
          blocks.push(card(view, spec, 'connect', 'will call'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push("## DIRECTOR'S NOTE");
          blocks.push(card(view, spec, 'about', 'director note'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## SCENES');
          blocks.push(card(view, spec, 'projects', 'scenes'));
          blocks.push(projectList(view));
          blocks.push('## CURTAIN TABLE');
          blocks.push(keyValueTable(['CUE', 'NOTE'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## STAGE CREW');
          blocks.push(card(view, spec, 'stack', 'stage crew'));
          blocks.push(skills || 'No crew listed.');
          blocks.push('## REVIEWS');
          blocks.push(stats || 'Add a GitHub username to show reviews.');
          blocks.push('## STAGE DOOR');
          blocks.push(card(view, spec, 'connect', 'stage door'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## THE PLAYBILL');
          blocks.push(keyValueTable(['CREDIT', 'NAME'], [
            ['STARRING', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## ACTS');
          blocks.push(card(view, spec, 'projects', 'acts'));
          blocks.push(view.projects.length ? projectsTable(view, ['ACT', 'TITLE', 'PROGRESS']) : '- No acts yet.');
          blocks.push('## THE LEAD');
          blocks.push(card(view, spec, 'about', 'lead'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## COSTUMES');
          blocks.push(card(view, spec, 'stack', 'costumes'));
          blocks.push(skills || 'No costumes listed.');
          blocks.push('## TICKET SALES');
          blocks.push(stats || 'Add a GitHub username to show ticket sales.');
          blocks.push('## RESERVATIONS');
          blocks.push(card(view, spec, 'connect', 'reservations'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push("## TONIGHT'S PROGRAMME");
          blocks.push(card(view, spec, 'projects', 'programme'));
          blocks.push(view.projects.length ? projectsTable(view, ['CURTAIN', 'PIECE', 'PROGRESS']) : '- No pieces yet.');
          blocks.push('## STARRING');
          blocks.push(card(view, spec, 'about', 'starring'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## CURTAIN CALL');
          blocks.push(statusTable(view, ['CALL', 'TIME']));
          blocks.push('## PROPS');
          blocks.push(card(view, spec, 'stack', 'props'));
          blocks.push(skills || 'No props listed.');
          blocks.push('## HOUSE COUNT');
          blocks.push(stats || 'Add a GitHub username to show the house count.');
          blocks.push('## ENCORE');
          blocks.push(card(view, spec, 'connect', 'encore'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'training': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## WARM-UP');
          blocks.push(card(view, spec, 'about', 'warm up'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## WORKOUT');
          blocks.push(card(view, spec, 'projects', 'workout'));
          blocks.push(view.projects.length ? projectsTable(view, ['LIFT', 'FOCUS', 'PROGRESS']) : '- No lifts yet.');
          blocks.push('## EQUIPMENT');
          blocks.push(card(view, spec, 'stack', 'equipment'));
          blocks.push(skills || 'No equipment listed.');
          blocks.push('## RECOVERY');
          blocks.push(statusTable(view, ['DAY', 'RECOVERY']));
          blocks.push('## PERSONAL BESTS');
          blocks.push(stats || 'Add a GitHub username to show personal bests.');
          blocks.push('## SPOTTER');
          blocks.push(card(view, spec, 'connect', 'spotter'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## COACH NOTES');
          blocks.push(card(view, spec, 'about', 'coach notes'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## SESSION LOG');
          blocks.push(card(view, spec, 'projects', 'session log'));
          blocks.push(projectList(view));
          blocks.push('## CHECK-IN');
          blocks.push(keyValueTable(['METRIC', 'VALUE'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## KIT BAG');
          blocks.push(card(view, spec, 'stack', 'kit bag'));
          blocks.push(skills || 'No kit listed.');
          blocks.push('## PROGRESS BOARD');
          blocks.push(stats || 'Add a GitHub username to show progress.');
          blocks.push('## TRAINING PARTNER');
          blocks.push(card(view, spec, 'connect', 'partner'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## ATHLETE PROFILE');
          blocks.push(keyValueTable(['FIELD', 'VALUE'], [
            ['NAME', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## TRAINING SPLIT');
          blocks.push(card(view, spec, 'projects', 'training split'));
          blocks.push(view.projects.length ? projectsTable(view, ['DAY', 'FOCUS', 'PROGRESS']) : '- No sessions yet.');
          blocks.push('## THE ATHLETE');
          blocks.push(card(view, spec, 'about', 'athlete'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## GYM BAG');
          blocks.push(card(view, spec, 'stack', 'gym bag'));
          blocks.push(skills || 'No kit listed.');
          blocks.push('## PERFORMANCE');
          blocks.push(stats || 'Add a GitHub username to show performance.');
          blocks.push('## CHECK IN');
          blocks.push(card(view, spec, 'connect', 'check in'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## DRILLS');
          blocks.push(card(view, spec, 'projects', 'drills'));
          blocks.push(view.projects.length ? projectsTable(view, ['DRILL', 'SETS', 'PROGRESS']) : '- No drills yet.');
          blocks.push('## BODY IN MOTION');
          blocks.push(card(view, spec, 'about', 'body'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## WEEK PLAN');
          blocks.push(statusTable(view, ['DAY', 'PLAN']));
          blocks.push('## SUPPLEMENTS');
          blocks.push(card(view, spec, 'stack', 'supplements'));
          blocks.push(skills || 'No supplements listed.');
          blocks.push('## LOGBOOK');
          blocks.push(stats || 'Add a GitHub username to show the log.');
          blocks.push('## CLUB DESK');
          blocks.push(card(view, spec, 'connect', 'club desk'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'library': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## CATALOGUE CARD');
          blocks.push(keyValueTable(['FIELD', 'ENTRY'], [
            ['AUTHOR', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## SHELVES');
          blocks.push(card(view, spec, 'projects', 'shelves'));
          blocks.push(view.projects.length ? projectsTable(view, ['CALL NO.', 'TITLE', 'PROGRESS']) : '- No books yet.');
          blocks.push('## ABOUT THE AUTHOR');
          blocks.push(card(view, spec, 'about', 'author'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## READING ROOM');
          blocks.push(card(view, spec, 'stack', 'reading room'));
          blocks.push(skills || 'No references listed.');
          blocks.push('## BORROWER STATS');
          blocks.push(stats || 'Add a GitHub username to show borrower stats.');
          blocks.push('## THE LIBRARIAN');
          blocks.push(card(view, spec, 'connect', 'librarian'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## AUTHOR BIO');
          blocks.push(card(view, spec, 'about', 'author bio'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## READING LIST');
          blocks.push(card(view, spec, 'projects', 'reading list'));
          blocks.push(projectList(view));
          blocks.push('## BOOKMARKS');
          blocks.push(keyValueTable(['BOOKMARK', 'NOTE'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## REFERENCE');
          blocks.push(card(view, spec, 'stack', 'reference'));
          blocks.push(skills || 'No references listed.');
          blocks.push('## ISSUE COUNTS');
          blocks.push(stats || 'Add a GitHub username to show issue counts.');
          blocks.push('## CHECK OUT');
          blocks.push(card(view, spec, 'connect', 'check out'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## NEW ARRIVALS');
          blocks.push(card(view, spec, 'projects', 'new arrivals'));
          blocks.push(view.projects.length ? projectsTable(view, ['TITLE', 'GENRE', 'PROGRESS']) : '- No arrivals yet.');
          blocks.push('## DUST JACKET');
          blocks.push(card(view, spec, 'about', 'dust jacket'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## DUE DATES');
          blocks.push(statusTable(view, ['ITEM', 'DUE']));
          blocks.push('## TRANSLATIONS');
          blocks.push(card(view, spec, 'stack', 'translations'));
          blocks.push(skills || 'No references listed.');
          blocks.push('## LIBRARY CARDS');
          blocks.push(stats || 'Add a GitHub username to show library cards.');
          blocks.push('## FRONT DESK');
          blocks.push(card(view, spec, 'connect', 'front desk'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## INDEX');
          blocks.push(keyValueTable(['HEADING', 'ENTRY'], [
            ['AUTHOR', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## THE STACKS');
          blocks.push(card(view, spec, 'about', 'the stacks'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## CHAPTERS');
          blocks.push(card(view, spec, 'projects', 'chapters'));
          blocks.push(view.projects.length ? projectsTable(view, ['CHAPTER', 'SUBJECT', 'PROGRESS']) : '- No chapters yet.');
          blocks.push('## GLOSSARY');
          blocks.push(statusList(view));
          blocks.push('## CIRCULATION');
          blocks.push(card(view, spec, 'stack', 'circulation'));
          blocks.push(skills || 'No references listed.');
          blocks.push('## RETURNS');
          blocks.push(stats || 'Add a GitHub username to show returns.');
          blocks.push('## LIBRARY DESK');
          blocks.push(card(view, spec, 'connect', 'library desk'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }

    case 'arena': {
      blocks.push(banner(view, spec));
      blocks.push(`# ${mdInline(view.heroTitle)}`);
      blocks.push(identityLine(view));
      switch (spec.variant) {
        case 0:
          blocks.push('## TEAM SHEET');
          blocks.push(card(view, spec, 'about', 'team sheet'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## FIXTURES');
          blocks.push(card(view, spec, 'projects', 'fixtures'));
          blocks.push(view.projects.length ? projectsTable(view, ['MATCH', 'SCOUTING', 'PROGRESS']) : '- No fixtures yet.');
          blocks.push('## KIT ROOM');
          blocks.push(card(view, spec, 'stack', 'kit room'));
          blocks.push(skills || 'No kit listed.');
          blocks.push('## NEXT MATCH');
          blocks.push(statusTable(view, ['MATCH', 'DETAIL']));
          blocks.push('## LEAGUE TABLE');
          blocks.push(stats || 'Add a GitHub username to show league stats.');
          blocks.push('## TICKET OFFICE');
          blocks.push(card(view, spec, 'connect', 'ticket office'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 1:
          blocks.push('## MATCH REPORT');
          blocks.push(card(view, spec, 'about', 'match report'));
          if (view.bio) blocks.push(`> ${mdInline(view.bio)}`);
          blocks.push('## HIGHLIGHTS');
          blocks.push(card(view, spec, 'projects', 'highlights'));
          blocks.push(projectList(view));
          blocks.push('## HALF-TIME');
          blocks.push(keyValueTable(['STAGE', 'NOTE'], [
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## SQUAD');
          blocks.push(card(view, spec, 'stack', 'squad'));
          blocks.push(skills || 'No squad listed.');
          blocks.push('## FAN POLL');
          blocks.push(stats || 'Add a GitHub username to show the fan poll.');
          blocks.push('## TOUCHLINE');
          blocks.push(card(view, spec, 'connect', 'touchline'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        case 2:
          blocks.push('## SCOREBOARD');
          blocks.push(keyValueTable(['BOARD', 'READING'], [
            ['CAPTAIN', `**${mdInline(view.name || view.displayName)}**`],
            ['ROLE', view.role ? mdInline(view.role) : ''],
            ['HANDLE', `@${mdInline(handle(view))}`],
            ['FOCUS', view.now ? mdInline(view.now) : ''],
            ['NEXT', view.next ? mdInline(view.next) : ''],
            ['OPEN TO', view.openTo ? mdInline(view.openTo) : ''],
          ]));
          blocks.push('## PLAYBOOK');
          blocks.push(card(view, spec, 'projects', 'playbook'));
          blocks.push(view.projects.length ? projectsTable(view, ['PLAY', 'PURPOSE', 'PROGRESS']) : '- No plays yet.');
          blocks.push('## THE CAPTAIN');
          blocks.push(card(view, spec, 'about', 'captain'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## BOOT BAG');
          blocks.push(card(view, spec, 'stack', 'boot bag'));
          blocks.push(skills || 'No boots listed.');
          blocks.push('## STATS SHEET');
          blocks.push(stats || 'Add a GitHub username to show the stats sheet.');
          blocks.push('## LOCKER ROOM');
          blocks.push(card(view, spec, 'connect', 'locker room'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
        default:
          blocks.push('## PRE-MATCH LINEUP');
          blocks.push(card(view, spec, 'projects', 'lineup'));
          blocks.push(view.projects.length ? projectsTable(view, ['POSITION', 'STRENGTH', 'PROGRESS']) : '- No lineup yet.');
          blocks.push('## THE COACH');
          blocks.push(card(view, spec, 'about', 'coach'));
          if (view.bio) blocks.push(mdInline(view.bio));
          blocks.push('## KICK-OFF');
          blocks.push(statusTable(view, ['WHISTLE', 'TIME']));
          blocks.push('## TRAINING KIT');
          blocks.push(card(view, spec, 'stack', 'training kit'));
          blocks.push(skills || 'No kit listed.');
          blocks.push('## SEASON RECORD');
          blocks.push(stats || 'Add a GitHub username to show the season record.');
          blocks.push('## CLUB HOUSE');
          blocks.push(card(view, spec, 'connect', 'club house'));
          blocks.push(contacts || `GitHub: @${mdInline(handle(view))}`);
          break;
      }
      if (game) blocks.push(game);
      if (view.closing) blocks.push(`> ${mdInline(view.closing)}`);
      break;
    }
  }

  return blocks.join('\n\n') + '\n';
}

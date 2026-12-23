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

export function generateSystemTheme(view: ProfileView, spec: SystemThemeSpec): string {
  const blocks: string[] = [`<!-- Forged with ReadmeForge · ${spec.name} (${spec.family} layout / ${spec.pack.id} pack) -->`];
  const contacts = contactBadges(view, spec);
  const skills = skillBadges(view, spec);
  const stats = statsBlock(view, spec);
  const game = gameSiteLine(view, spec);
  const status = nowNextOpen(view);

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
  }

  return blocks.join('\n\n') + '\n';
}

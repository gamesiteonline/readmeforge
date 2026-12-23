import {
  badgeUrl,
  codeBlock,
  escapeHtml,
  imgLink,
  imgTag,
  mdInline,
  progressBar,
  typingUrl,
  withQuery,
} from '../format';
import type { ProfileView } from '../view';
import { genericTypingLines } from '../view';
import {
  ACTIVITY_GRAPH,
  CAPSULE,
  STATS_CARD,
  STREAK_CARD,
} from './endpoints';

const GREEN = '00FF66';
const DARK_GREEN = '007A3D';
const BLACK = '000000';

function commandHeading(command: string): string {
  return `## $ ${command}`;
}

function centeredImage(src: string, alt: string, width?: string): string {
  return `<p align="center">\n  ${imgTag({ src, alt, width })}\n</p>`;
}

function contactBadge(
  href: string,
  label: string,
  message: string,
  logo: string,
  alt: string,
): string {
  return imgLink(href, {
    src: badgeUrl({
      label,
      message,
      color: DARK_GREEN,
      labelColor: BLACK,
      logo,
      logoColor: '9DFFB0',
    }),
    alt,
  });
}

export function generateTerminal(view: ProfileView): string {
  const blocks: string[] = ['<!-- Forged with ReadmeForge · Terminal -->'];

  const bannerSize = view.heroTitle.length > 12 ? 42 : 58;
  const banner = withQuery(CAPSULE, {
    type: 'rect',
    color: '0:000000,100:001a0d',
    height: 170,
    section: 'header',
    text: view.heroTitle,
    fontSize: bannerSize,
    fontColor: GREEN,
    animation: 'twinkling',
  });
  blocks.push(
    centeredImage(
      banner,
      `${view.displayName}${view.role ? `, ${view.role}` : ''}. A green terminal banner.`,
      '100%',
    ),
  );

  const typingLines = view.isFahad
    ? ['AI Architect', 'Full-Stack Engineer', 'Always Shipping']
    : genericTypingLines(view);
  blocks.push(
    centeredImage(
      typingUrl({
        font: 'JetBrains Mono',
        weight: 700,
        size: 22,
        color: '00FF66',
        background: '000000',
        width: 600,
        duration: 2300,
        pause: 700,
        lines: typingLines,
      }),
      `Animated roles: ${typingLines.join(', ')}`,
      '600',
    ),
  );

  const contacts: string[] = [];
  if (view.website) contacts.push(contactBadge(view.website, 'PORTFOLIO', 'OPEN', 'googlechrome', 'Portfolio'));
  if (view.github) contacts.push(contactBadge(view.github, 'GITHUB', 'VISIT', 'github', 'GitHub'));
  if (view.mailto) contacts.push(contactBadge(view.mailto, 'EMAIL', 'SEND', 'gmail', 'Email'));
  if (view.x) contacts.push(contactBadge(view.x, 'X', 'FOLLOW', 'x', 'X profile'));
  if (view.linkedin) contacts.push(contactBadge(view.linkedin, 'LINKEDIN', 'CONNECT', 'linkedin', 'LinkedIn profile'));
  if (contacts.length) {
    blocks.push(`<p align="center">\n${contacts.map((item) => `  ${item}`).join('\n')}\n</p>`);
  }

  // whoami
  const whoamiLines: string[] = ['$ whoami'];
  whoamiLines.push(view.name || view.displayName);
  if (view.username) whoamiLines.push('', '$ echo "$GITHUB_USER"', `@${view.username}`);
  if (view.role) whoamiLines.push('', '$ echo "$ROLE"', view.role);
  if (view.bio) whoamiLines.push('', '$ cat bio.txt', view.bio);
  blocks.push(commandHeading('whoami'));
  blocks.push(codeBlock(whoamiLines.join('\n'), 'console'));

  // status
  const statusLines: string[] = [];
  if (view.now) statusLines.push(`NOW      :: ${view.now}`);
  if (view.next) statusLines.push(`NEXT     :: ${view.next}`);
  if (view.openTo) statusLines.push(`OPEN TO  :: ${view.openTo}`);
  if (statusLines.length) {
    blocks.push(commandHeading('status --now'));
    blocks.push(codeBlock(statusLines.join('\n'), 'console'));
  }

  // projects
  if (view.projects.length) {
    blocks.push(commandHeading('ls -la projects/'));
    const rows = view.projects.map((project) => {
      const name = `**${mdInline(project.name)}**`;
      const description = project.description ? mdInline(project.description) : '—';
      const progress =
        project.progress !== undefined
          ? `\`${progressBar(project.progress)} ${project.progress}%\``
          : '—';
      const action = project.link
        ? `<a href="${escapeHtml(project.link)}">OPEN ↗</a>`
        : '—';
      return `| ${name} | ${description} | ${progress} | ${action} |`;
    });
    blocks.push(
      [
        '| PROJECT | BRIEF | PROGRESS | LINK |',
        '| :--- | :--- | :--- | :---: |',
        ...rows,
      ].join('\n'),
    );
  }

  // skills
  if (view.skills.length) {
    blocks.push(commandHeading('cat stack.txt'));
    const skillBadges = view.skills.map((skill) =>
      imgTag({
        src: badgeUrl({
          message: skill,
          color: DARK_GREEN,
          style: 'for-the-badge',
        }),
        alt: `${skill} badge`,
      }),
    );
    blocks.push(`<p align="center">\n${skillBadges.map((item) => `  ${item}`).join('\n')}\n</p>`);
  }

  // stats
  if (view.githubUsername) {
    const owner = view.displayName;
    const stats = withQuery(`${STATS_CARD}/`, {
      username: view.githubUsername,
      show_icons: 'true',
      bg_color: '020604',
      title_color: GREEN,
      text_color: '9DFFB0',
      icon_color: GREEN,
      hide_border: 'true',
      count_private: 'true',
      include_all_commits: 'true',
    });
    const streak = withQuery(STREAK_CARD, {
      user: view.githubUsername,
      hide_border: 'true',
      background: '020604',
      border: DARK_GREEN,
      stroke: DARK_GREEN,
      ring: GREEN,
      fire: GREEN,
      currStreakNum: '9DFFB0',
      currStreakLabel: GREEN,
      sideNums: '9DFFB0',
      sideLabels: GREEN,
      dates: '4E8F62',
    });
    const activity = withQuery(ACTIVITY_GRAPH, {
      username: view.githubUsername,
      bg_color: '020604',
      color: GREEN,
      line: '7DFF9B',
      point: GREEN,
      area: 'true',
      area_color: '006B35',
      hide_border: 'true',
      title_color: GREEN,
    });
    blocks.push(commandHeading('github --stats'));
    blocks.push(
      `<p align="center">\n  ${imgTag({ src: stats, alt: `${owner}'s GitHub stats`, width: '49%' })}\n  ${imgTag({ src: streak, alt: `${owner}'s GitHub streak`, width: '49%' })}\n</p>`,
    );
    blocks.push(centeredImage(activity, `${owner}'s GitHub activity graph`, '100%'));
  }

  // game site
  if (view.gameSiteEnabled) {
    blocks.push(commandHeading('./game-site-online --launch'));
    const launch: string[] = [];
    launch.push(
      imgLink(view.gameSiteUrl, {
        src: badgeUrl({
          label: 'GAME SITE',
          message: 'LAUNCH',
          color: DARK_GREEN,
          labelColor: BLACK,
          logo: 'googlechrome',
          logoColor: '9DFFB0',
        }),
        alt: 'Launch Game Site Online',
      }),
    );
    if (view.mailto) {
      launch.push(
        imgLink(view.mailto, {
          src: badgeUrl({
            label: 'SAY HI',
            message: 'EMAIL',
            color: DARK_GREEN,
            labelColor: BLACK,
            logo: 'gmail',
            logoColor: '9DFFB0',
          }),
          alt: `Email ${ownerName(view)}`,
        }),
      );
    }
    blocks.push(`<p align="center">\n${launch.map((item) => `  ${item}`).join('\n')}\n</p>`);
    if (view.gameSiteTagline) {
      blocks.push(`<p align="center"><strong>${mdInline(view.gameSiteTagline)}</strong></p>`);
    }
    blocks.push(`<p align="center"><a href="${escapeHtml(view.gameSiteUrl)}">${escapeHtml(view.gameSiteUrl)}</a></p>`);
  }

  // exit
  if (view.closing) {
    blocks.push(commandHeading('exit'));
    blocks.push(`<h3 align="center">${mdInline(view.closing)}</h3>`);
    blocks.push('<p align="center"><code>process finished with exit code 0</code></p>');
  }

  return blocks.join('\n\n') + '\n';
}

function ownerName(view: ProfileView): string {
  return view.name || view.displayName;
}

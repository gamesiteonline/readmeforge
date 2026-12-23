import {
  badgeUrl,
  escapeHtml,
  imgLink,
  imgTag,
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
  STATS_CARD,
  STREAK_CARD,
} from './endpoints';

const NIGHT = '14082E';
const PINK = 'C81EAB';
const CYAN = '0B8FA8';
const VIOLET = '6D3BFF';

function center(src: string, alt: string, width?: string): string {
  return `<p align="center">\n  ${imgTag({ src, alt, width })}\n</p>`;
}

function neonBadge(
  href: string,
  label: string,
  message: string,
  logo: string,
  alt: string,
  color: string,
): string {
  return imgLink(href, {
    src: badgeUrl({
      label,
      message,
      color,
      labelColor: NIGHT,
      logo,
      logoColor: 'ffffff',
    }),
    alt,
  });
}

export function generateNeon(view: ProfileView): string {
  const blocks: string[] = ['<!-- Forged with ReadmeForge · Neon Arcade -->'];

  const bannerSize = view.heroTitle.length > 12 ? 46 : view.heroTitle.length > 9 ? 58 : 72;
  const banner = withQuery(CAPSULE, {
    type: 'waving',
    color: '0:12082b,35:7b2cff,70:ff3fd8,100:25f4ff',
    height: 230,
    section: 'header',
    text: view.heroTitle,
    fontSize: bannerSize,
    fontColor: 'ffffff',
    desc: view.role || undefined,
    descSize: 18,
    descAlignY: 74,
    animation: 'twinkling',
  });
  blocks.push(center(banner, `${view.displayName}${view.role ? `, ${view.role}` : ''}. A neon arcade banner in pink, violet and cyan.`, '100%'));
  blocks.push('<p align="center"><code>PLAYER ONE // READY</code></p>');

  const typingLines = view.isFahad
    ? ['AI Architect', 'Full-Stack Developer', 'Always Shipping']
    : genericTypingLines(view);
  blocks.push(
    center(
      typingUrl({
        font: 'Orbitron',
        weight: 700,
        size: 24,
        color: 'FFE66D',
        background: '0B0417',
        width: 640,
        duration: 2300,
        pause: 650,
        lines: typingLines,
      }),
      `Animated roles: ${typingLines.join(', ')}`,
      '640',
    ),
  );

  const contacts: string[] = [];
  if (view.website) contacts.push(neonBadge(view.website, 'PORTFOLIO', 'OPEN', 'googlechrome', 'Portfolio', PINK));
  if (view.github) contacts.push(neonBadge(view.github, 'GITHUB', 'FOLLOW', 'github', 'GitHub', CYAN));
  if (view.mailto) contacts.push(neonBadge(view.mailto, 'EMAIL', 'SEND', 'gmail', 'Email', VIOLET));
  if (view.x) contacts.push(neonBadge(view.x, 'X', 'FOLLOW', 'x', 'X profile', PINK));
  if (view.linkedin) contacts.push(neonBadge(view.linkedin, 'LINKEDIN', 'CONNECT', 'linkedin', 'LinkedIn profile', CYAN));
  if (contacts.length) {
    blocks.push(`<p align="center">\n${contacts.map((item) => `  ${item}`).join('\n')}\n</p>`);
  }

  // PLAYER INFO
  if (view.bio || view.role) {
    const intro: string[] = [];
    if (view.role) intro.push(`<strong>${mdInline(view.role.toUpperCase())}</strong>`);
    if (view.bio) intro.push(mdInline(view.bio));
    blocks.push(['## PLAYER INFO', `<blockquote><p>${intro.join('<br />')}</p></blockquote>`].join('\n\n'));
  }

  // NOW PLAYING
  if (view.projects.length) {
    const rows = view.projects.map((project, index) => {
      const stage = String(index + 1).padStart(2, '0');
      const name = project.link
        ? `<a href="${escapeHtml(project.link)}"><strong>${mdInline(project.name)}</strong></a>`
        : `**${mdInline(project.name)}**`;
      const description = project.description ? mdInline(project.description) : '—';
      const progress =
        project.progress !== undefined
          ? `\`${progressBar(project.progress, 10, '▰', '▱')} ${project.progress}%\``
          : '—';
      return `| ${stage} | ${name} | ${description} | ${progress} |`;
    });
    blocks.push(
      [
        '## NOW PLAYING',
        ['| STAGE | QUEST | BRIEF | PROGRESS |', '| :---: | :--- | :--- | :---: |', ...rows].join('\n'),
      ].join('\n\n'),
    );
  }

  // POWER-UPS
  const categorized = categorizeSkills(view.skills);
  const powerBlocks: string[] = [];
  if (categorized.known.length) {
    for (const group of chunk(categorized.known, 7)) {
      powerBlocks.push(
        center(
          iconUrl(
            group.map((entry) => entry.slug),
            'dark',
          ),
          `Power-ups: ${group.map((entry) => entry.label).join(', ')}`,
        ),
      );
    }
  }
  if (categorized.unknown.length) {
    const badges = categorized.unknown.map((skill) =>
      imgTag({
        src: badgeUrl({ message: skill, color: '4B2AC7', style: 'for-the-badge' }),
        alt: `${skill} badge`,
      }),
    );
    powerBlocks.push(`<p align="center">\n${badges.map((badge) => `  ${badge}`).join('\n')}\n</p>`);
  }
  if (powerBlocks.length) blocks.push(['## POWER-UPS', ...powerBlocks].join('\n\n'));

  // NEXT STAGE
  const stageRows: string[] = [];
  if (view.now) stageRows.push(`| **NOW** | ${mdInline(view.now)} |`);
  if (view.next) stageRows.push(`| **NEXT** | ${mdInline(view.next)} |`);
  if (view.openTo) stageRows.push(`| **OPEN TO** | ${mdInline(view.openTo)} |`);
  if (stageRows.length) {
    blocks.push(
      [
        '## NEXT STAGE',
        ['| MODE | STATUS |', '| :---: | :--- |', ...stageRows].join('\n'),
      ].join('\n\n'),
    );
  }

  // LEADERBOARD
  if (view.githubUsername) {
    const owner = view.displayName;
    const stats = withQuery(`${STATS_CARD}/`, {
      username: view.githubUsername,
      show_icons: 'true',
      bg_color: '0B0417',
      title_color: 'FFE66D',
      text_color: 'F8EAFF',
      icon_color: '25F4FF',
      hide_border: 'true',
      border_radius: '14',
      count_private: 'true',
      include_all_commits: 'true',
    });
    const streak = withQuery(STREAK_CARD, {
      user: view.githubUsername,
      hide_border: 'true',
      background: '0B0417',
      border: VIOLET,
      stroke: VIOLET,
      ring: 'FF3FD8',
      fire: 'FFE66D',
      currStreakNum: 'F8EAFF',
      currStreakLabel: '25F4FF',
      sideNums: 'F8EAFF',
      sideLabels: '25F4FF',
      dates: 'A98FD6',
    });
    const activity = withQuery(ACTIVITY_GRAPH, {
      username: view.githubUsername,
      bg_color: '0B0417',
      color: '25F4FF',
      line: 'FF3FD8',
      point: 'FFE66D',
      area: 'true',
      area_color: '6D3BFF',
      hide_border: 'true',
      title_color: 'FFE66D',
    });
    blocks.push('## LEADERBOARD');
    blocks.push(
      `<p align="center">\n  ${imgTag({ src: stats, alt: `${owner}'s GitHub stats`, width: '49%' })}\n  ${imgTag({ src: streak, alt: `${owner}'s GitHub streak`, width: '49%' })}\n</p>`,
    );
    blocks.push(center(activity, `${owner}'s GitHub activity graph`, '100%'));
  }

  // BONUS STAGE
  if (view.gameSiteEnabled) {
    const bonusBanner = withQuery(CAPSULE, {
      type: 'rect',
      color: '0:12082b,50:7b2cff,100:ff3fd8',
      height: 100,
      section: 'header',
      text: 'GAME SITE ONLINE',
      fontSize: 34,
      fontColor: 'ffe66d',
      animation: 'twinkling',
    });
    blocks.push('## BONUS STAGE');
    blocks.push(center(bonusBanner, 'Game Site Online banner', '100%'));
    const bonus: string[] = [];
    bonus.push(neonBadge(view.gameSiteUrl, 'INSERT COIN', 'PLAY NOW', 'googlechrome', 'Play Game Site Online', PINK));
    if (view.mailto) {
      bonus.push(neonBadge(view.mailto, 'SAY HI', 'EMAIL', 'gmail', `Email ${view.name || view.displayName}`, CYAN));
    }
    blocks.push(`<p align="center">\n${bonus.map((item) => `  ${item}`).join('\n')}\n</p>`);
    if (view.gameSiteTagline) {
      blocks.push(`<p align="center"><strong>${mdInline(view.gameSiteTagline)}</strong></p>`);
    }
  }

  if (view.closing) {
    blocks.push('## CONTINUE');
    blocks.push(`<p align="center"><strong>${mdInline(view.closing)}</strong></p>`);
    blocks.push('<p align="center"><sub>PRESS START AGAIN</sub></p>');
  }

  return blocks.join('\n\n') + '\n';
}

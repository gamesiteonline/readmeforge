import {
  badgeUrl,
  escapeHtml,
  imgLink,
  imgTag,
  mdInline,
  withQuery,
} from '../format';
import { chunk, categorizeSkills, iconUrl } from '../skills';
import type { ProfileView } from '../view';
import { CAPSULE, STATS_CARD, STREAK_CARD } from './endpoints';

const SAGE = '3F5B43';
const LEAF = '55735B';
const TERRACOTTA = 'A9573A';

function center(src: string, alt: string, width?: string): string {
  return `<p align="center">\n  ${imgTag({ src, alt, width })}\n</p>`;
}

function contactBadge(
  href: string,
  label: string,
  message: string,
  logo: string,
  alt: string,
  color = LEAF,
): string {
  return imgLink(href, {
    src: badgeUrl({
      label,
      message,
      color,
      labelColor: SAGE,
      logo,
      logoColor: 'ffffff',
    }),
    alt,
  });
}

export function generateBotanical(view: ProfileView): string {
  const blocks: string[] = ['<!-- Forged with ReadmeForge · Botanical -->'];

  // A warm sage-and-cream banner keeps the header solid while images load.
  const titleSize = view.heroTitle.length > 24 ? 36 : view.heroTitle.length > 12 ? 50 : 72;
  const banner = withQuery(CAPSULE, {
    type: 'soft',
    color: '0:F3EAD8,55:E4DAC4,100:B7CBAE',
    height: 190,
    section: 'header',
    text: view.heroTitle,
    fontSize: titleSize,
    fontColor: '2F4A36',
    desc: view.role || undefined,
    descSize: 18,
    descAlignY: 72,
    animation: 'twinkling',
  });
  blocks.push(
    center(
      banner,
      `${view.displayName}${view.role ? `, ${view.role}` : ''}. A warm botanical banner in sage and cream.`,
    ),
  );
  if (view.bio) {
    blocks.push(`<p align="center"><em>${mdInline(view.bio)}</em></p>`);
  }

  const contacts: string[] = [];
  if (view.website) contacts.push(contactBadge(view.website, 'PORTFOLIO', 'VISIT', 'googlechrome', 'Portfolio'));
  if (view.github) contacts.push(contactBadge(view.github, 'GITHUB', 'VISIT', 'github', 'GitHub'));
  if (view.mailto) contacts.push(contactBadge(view.mailto, 'EMAIL', 'SAY HI', 'gmail', 'Email', TERRACOTTA));
  if (view.x) contacts.push(contactBadge(view.x, 'X', 'HELLO', 'x', 'X profile'));
  if (view.linkedin) contacts.push(contactBadge(view.linkedin, 'LINKEDIN', 'CONNECT', 'linkedin', 'LinkedIn profile', TERRACOTTA));
  if (contacts.length) {
    blocks.push(`<p align="center">\n${contacts.map((item) => `  ${item}`).join('\n')}\n</p>`);
  }

  // WHAT'S GROWING
  if (view.projects.length) {
    const rows = view.projects.map((project) => {
      const name = project.link
        ? `<a href="${escapeHtml(project.link)}"><strong>${mdInline(project.name)}</strong></a>`
        : `**${mdInline(project.name)}**`;
      const description = project.description ? mdInline(project.description) : '—';
      const progress = project.progress !== undefined ? `🌿 ${project.progress}%` : '—';
      return `| ${name} | ${description} | ${progress} |`;
    });
    blocks.push(
      [
        "## 🌱 What's Growing",
        ['| In the garden | A little about it | Progress |', '| :--- | :--- | :---: |', ...rows].join('\n'),
      ].join('\n\n'),
    );
  }

  // IN THIS SEASON
  const seasonRows: string[] = [];
  if (view.now) seasonRows.push(`| ☀️ **Now** | ${mdInline(view.now)} |`);
  if (view.next) seasonRows.push(`| 🌙 **Next** | ${mdInline(view.next)} |`);
  if (view.openTo) seasonRows.push(`| 🤝 **Open to** | ${mdInline(view.openTo)} |`);
  if (seasonRows.length) {
    blocks.push(
      [
        '## ☀️ In This Season',
        ['| Season | Intention |', '| :---: | :--- |', ...seasonRows].join('\n'),
      ].join('\n\n'),
    );
  }

  // THE TOOL SHED
  const categorized = categorizeSkills(view.skills);
  const toolBlocks: string[] = [];
  if (categorized.known.length) {
    for (const group of chunk(categorized.known, 7)) {
      toolBlocks.push(
        center(
          iconUrl(
            group.map((entry) => entry.slug),
            'light',
          ),
          `Tools: ${group.map((entry) => entry.label).join(', ')}`,
        ),
      );
    }
  }
  if (categorized.unknown.length) {
    const badges = categorized.unknown.map((skill) =>
      imgTag({
        src: badgeUrl({ message: skill, color: LEAF, style: 'for-the-badge' }),
        alt: `${skill} badge`,
      }),
    );
    toolBlocks.push(`<p align="center">\n${badges.map((badge) => `  ${badge}`).join('\n')}\n</p>`);
  }
  if (toolBlocks.length) {
    blocks.push(['## 🌿 The Tool Shed', ...toolBlocks].join('\n\n'));
  }

  // FIELD NOTES
  if (view.githubUsername) {
    const owner = view.displayName;
    const stats = withQuery(`${STATS_CARD}/`, {
      username: view.githubUsername,
      show_icons: 'true',
      bg_color: 'F7F2E7',
      title_color: SAGE,
      text_color: '4B4A3F',
      icon_color: 'C77B5C',
      hide_border: 'true',
      border_radius: '18',
      count_private: 'true',
      include_all_commits: 'true',
    });
    const streak = withQuery(STREAK_CARD, {
      user: view.githubUsername,
      hide_border: 'true',
      background: 'F7F2E7',
      border: 'D8CBB6',
      stroke: 'D8CBB6',
      ring: '6B8F71',
      fire: 'C77B5C',
      currStreakNum: SAGE,
      currStreakLabel: '6B8F71',
      sideNums: SAGE,
      sideLabels: '6B8F71',
      dates: '8A8576',
    });
    blocks.push(
      [
        '## 📖 Field Notes',
        `<p align="center">\n  ${imgTag({ src: stats, alt: `${owner}'s GitHub stats`, width: '49%' })}\n  ${imgTag({ src: streak, alt: `${owner}'s GitHub streak`, width: '49%' })}\n</p>`,
      ].join('\n\n'),
    );
  }

  // GAME SITE ONLINE
  if (view.gameSiteEnabled) {
    const gardenBadges: string[] = [];
    gardenBadges.push(contactBadge(view.gameSiteUrl, 'GAME SITE', 'STEP IN', 'googlechrome', 'Visit Game Site Online', LEAF));
    if (view.mailto) {
      gardenBadges.push(contactBadge(view.mailto, 'SAY HI', 'HELLO', 'gmail', `Email ${view.name || view.displayName}`, TERRACOTTA));
    }
    const siteBlocks = ['## 🌻 Game Site Online'];
    if (view.gameSiteTagline) {
      siteBlocks.push(`<p align="center"><em>${mdInline(view.gameSiteTagline)}</em></p>`);
    }
    siteBlocks.push(`<p align="center">\n${gardenBadges.map((item) => `  ${item}`).join('\n')}\n</p>`);
    blocks.push(siteBlocks.join('\n\n'));
  }

  if (view.closing) {
    blocks.push('<p align="center">🌿 · 🌱 · 🌿</p>');
    blocks.push(`<p align="center"><em>${mdInline(view.closing)}</em></p>`);
  }

  return blocks.join('\n\n') + '\n';
}

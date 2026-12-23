import {
  badgeUrl,
  escapeHtml,
  imgLink,
  imgTag,
  mdInline,
  progressBar,
  withQuery,
} from '../format';
import type { ProfileView } from '../view';
import { STATS_CARD, TOP_LANGS_CARD } from './endpoints';

const INK = '0A0A0A';
const ORANGE = 'B83A0F';
const OLIVE = '4C5B0F';

function contactBadge(
  href: string,
  label: string,
  message: string,
  logo: string,
  alt: string,
): string {
  const url = badgeUrl({
    label,
    message,
    color: ORANGE,
    labelColor: INK,
    logo,
    logoColor: 'ffffff',
  });
  return imgLink(href, { src: url, alt });
}

export function generateBrutalist(view: ProfileView): string {
  let counter = 0;
  const section = (title: string) => `## ${String(++counter).padStart(2, '0')} / ${title}`;

  const heroBlocks: string[] = [];
  const kicker: string[] = [
    imgTag({
      src: badgeUrl({
        label: 'README',
        message: 'VOL. 01',
        color: ORANGE,
        labelColor: INK,
      }),
      alt: 'README, volume 01',
    }),
  ];
  if (view.githubUsername) {
    kicker.push(
      imgTag({
        src: badgeUrl({
          label: 'USER',
          message: `@${view.githubUsername}`,
          color: OLIVE,
          labelColor: INK,
        }),
        alt: `GitHub user @${view.githubUsername}`,
      }),
    );
  }
  heroBlocks.push(`<p>\n${kicker.map((item) => `  ${item}`).join('\n')}\n</p>`);
  heroBlocks.push(`<h1 align="left">${mdInline(view.heroTitle)}</h1>`);

  const byline: string[] = [];
  if (view.name) byline.push(`<strong>${mdInline(view.name)}</strong>`);
  if (view.githubUsername && view.github) {
    byline.push(
      `<a href="${escapeHtml(view.github)}">@${mdInline(view.githubUsername)}</a>`,
    );
  }
  if (byline.length) heroBlocks.push(`<p>${byline.join(' / ')}</p>`);
  if (view.role) heroBlocks.push(`<p><strong>${mdInline(view.role.toUpperCase())}</strong></p>`);
  if (view.bio) heroBlocks.push(`> ${mdInline(view.bio)}`);

  const contacts: string[] = [];
  if (view.website) contacts.push(contactBadge(view.website, 'PORTFOLIO', 'OPEN', 'googlechrome', 'Portfolio'));
  if (view.github) contacts.push(contactBadge(view.github, 'GITHUB', 'VIEW', 'github', 'GitHub'));
  if (view.mailto) contacts.push(contactBadge(view.mailto, 'EMAIL', 'SEND', 'gmail', 'Email'));
  if (view.x) contacts.push(contactBadge(view.x, 'X', 'FOLLOW', 'x', 'X profile'));
  if (view.linkedin) contacts.push(contactBadge(view.linkedin, 'LINKEDIN', 'CONNECT', 'linkedin', 'LinkedIn profile'));
  if (contacts.length) {
    heroBlocks.push(`<p>\n${contacts.map((item) => `  ${item}`).join('\n')}\n</p>`);
  }

  const sections: string[] = [];

  // THE HUMAN
  const statusRows: string[] = [];
  if (view.now) statusRows.push(`| **NOW** | ${mdInline(view.now)} |`);
  if (view.next) statusRows.push(`| **NEXT** | ${mdInline(view.next)} |`);
  if (view.openTo) statusRows.push(`| **OPEN TO** | ${mdInline(view.openTo)} |`);
  if (statusRows.length) {
    sections.push(
      [
        section('THE HUMAN'),
        ['| STATUS | SIGNAL |', '| :--- | :--- |', ...statusRows].join('\n'),
      ].join('\n\n'),
    );
  }

  // THE STACK
  if (view.skills.length) {
    const skillBadges = view.skills.map((skill, index) =>
      imgTag({
        src: badgeUrl({
          message: skill,
          color: index % 4 === 3 ? ORANGE : INK,
          style: 'for-the-badge',
        }),
        alt: `${skill} badge`,
      }),
    );
    sections.push(
      `${section('THE STACK')}\n\n<p>\n${skillBadges.map((item) => `  ${item}`).join('\n')}\n</p>`,
    );
  }

  // THE WORK
  if (view.projects.length) {
    const rows = view.projects.map((project, index) => {
      const number = String(index + 1).padStart(2, '0');
      const name = project.link
        ? `<a href="${escapeHtml(project.link)}"><strong>${mdInline(project.name)}</strong></a>`
        : `**${mdInline(project.name)}**`;
      const description = project.description ? mdInline(project.description) : '—';
      const progress =
        project.progress !== undefined
          ? `\`${progressBar(project.progress)} ${project.progress}%\``
          : '—';
      return `| ${number} | ${name} | ${description} | ${progress} |`;
    });
    sections.push(
      [
        section('THE WORK'),
        [
          '| # | PROJECT | BRIEF | PROGRESS |',
          '| :--- | :--- | :--- | :--- |',
          ...rows,
        ].join('\n'),
      ].join('\n\n'),
    );
  }

  // LIVE NUMBERS
  if (view.githubUsername) {
    const owner = view.displayName;
    const stats = withQuery(`${STATS_CARD}/`, {
      username: view.githubUsername,
      show_icons: 'true',
      bg_color: 'EDE8DB',
      title_color: INK,
      text_color: INK,
      icon_color: ORANGE,
      hide_border: 'true',
      border_radius: '0',
      count_private: 'true',
      include_all_commits: 'true',
    });
    const topLangs = withQuery(TOP_LANGS_CARD, {
      username: view.githubUsername,
      layout: 'compact',
      langs_count: '6',
      bg_color: 'EDE8DB',
      title_color: INK,
      text_color: INK,
      hide_border: 'true',
      border_radius: '0',
    });
    sections.push(
      [
        section('LIVE NUMBERS'),
        `<p>\n  ${imgTag({ src: stats, alt: `${owner}'s GitHub stats`, width: '49%' })}\n  ${imgTag({ src: topLangs, alt: `${owner}'s most used languages`, width: '49%' })}\n</p>`,
      ].join('\n\n'),
    );
  }

  // GAME SITE ONLINE
  if (view.gameSiteEnabled) {
    const gameBadges: string[] = [];
    gameBadges.push(
      imgLink(view.gameSiteUrl, {
        src: badgeUrl({
          label: 'GAME SITE',
          message: 'PLAY NOW',
          color: ORANGE,
          labelColor: INK,
          logo: 'googlechrome',
          logoColor: 'ffffff',
        }),
        alt: 'Play Game Site Online',
      }),
    );
    if (view.mailto) {
      gameBadges.push(
        imgLink(view.mailto, {
          src: badgeUrl({
            label: 'SAY HI',
            message: 'EMAIL',
            color: OLIVE,
            labelColor: INK,
            logo: 'gmail',
            logoColor: 'ffffff',
          }),
          alt: `Email ${ownerName(view)}`,
        }),
      );
    }
    const gameParts = [
      section('GAME SITE ONLINE'),
      `<p>\n${gameBadges.map((item) => `  ${item}`).join('\n')}\n</p>`,
    ];
    if (view.gameSiteTagline) {
      gameParts.push(`**${mdInline(view.gameSiteTagline)}**`);
    }
    sections.push(gameParts.join('\n\n'));
  }

  let closing = '';
  if (view.closing) {
    closing = `---\n\n## ${mdInline(view.closing)}`;
  }

  const chunks: string[] = [
    '<!-- Forged with ReadmeForge · Brutalist -->',
    heroBlocks.join('\n\n'),
  ];
  if (sections.length) chunks.push(sections.join('\n\n---\n\n'));
  if (closing) chunks.push(closing);

  return chunks.join('\n\n') + '\n';
}

function ownerName(view: ProfileView): string {
  return view.name || view.displayName;
}

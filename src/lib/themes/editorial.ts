import {
  escapeHtml,
  imgTag,
  mdInline,
  progressBar,
  withQuery,
} from '../format';
import type { ProfileView } from '../view';
import { STATS_CARD, TOP_LANGS_CARD } from './endpoints';

function textLink(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}">${mdInline(label)}</a>`;
}

export function generateEditorial(view: ProfileView): string {
  let counter = 0;
  const section = (title: string) => `## ${String(++counter).padStart(2, '0')} · ${title}`;

  const blocks: string[] = ['<!-- Forged with ReadmeForge · Editorial -->'];

  blocks.push('<p align="center"><sub>PROFILE · VOL. 01</sub></p>');
  blocks.push(`<h1 align="center">${mdInline(view.heroTitle)}</h1>`);

  const byline: string[] = [];
  if (view.name) byline.push(`<strong>${mdInline(view.name)}</strong>`);
  if (view.role) byline.push(`<em>${mdInline(view.role)}</em>`);
  if (byline.length) blocks.push(`<p align="center">${byline.join(' · ')}</p>`);
  if (view.githubUsername) {
    blocks.push(`<p align="center"><sub>@${mdInline(view.githubUsername)}</sub></p>`);
  }

  const links: string[] = [];
  if (view.website) links.push(textLink(view.website, 'Portfolio'));
  if (view.github) links.push(textLink(view.github, 'GitHub'));
  if (view.mailto) links.push(textLink(view.mailto, 'Email'));
  if (view.x) links.push(textLink(view.x, 'X'));
  if (view.linkedin) links.push(textLink(view.linkedin, 'LinkedIn'));
  if (links.length) blocks.push(`<p align="center">${links.join(' · ')}</p>`);

  if (view.bio) {
    blocks.push(`<blockquote><p><em>${mdInline(view.bio)}</em></p></blockquote>`);
  }

  blocks.push('---');

  const sections: string[] = [];

  // THE BRIEF
  if (view.now || view.next || view.openTo) {
    const now = view.now ? mdInline(view.now) : '—';
    const next = view.next ? mdInline(view.next) : '—';
    const openTo = view.openTo ? mdInline(view.openTo) : '—';
    sections.push(
      [
        section('THE BRIEF'),
        [
          '| NOW | NEXT | OPEN TO |',
          '| :--- | :--- | :--- |',
          `| ${now} | ${next} | ${openTo} |`,
        ].join('\n'),
      ].join('\n\n'),
    );
  }

  // SELECTED WORK
  if (view.projects.length) {
    const rows = view.projects.map((project, index) => {
      const number = String(index + 1).padStart(2, '0');
      const name = project.link
        ? textLink(project.link, project.name)
        : mdInline(project.name);
      const description = project.description ? mdInline(project.description) : '—';
      const progress =
        project.progress !== undefined
          ? `${progressBar(project.progress, 10, '■', '□')} ${project.progress}%`
          : '—';
      return `| ${number} | ${name} | ${description} | ${progress} |`;
    });
    sections.push(
      [
        section('SELECTED WORK'),
        [
          '| NO. | PROJECT | DESCRIPTION | PROGRESS |',
          '| :--- | :--- | :--- | ---: |',
          ...rows,
        ].join('\n'),
      ].join('\n\n'),
    );
  }

  // THE INDEX
  if (view.skills.length) {
    const list = view.skills.map((skill) => mdInline(skill)).join(' · ');
    sections.push(`${section('THE INDEX')}\n\n<p align="center"><em>${list}</em></p>`);
  }

  // THE LEDGER
  if (view.githubUsername) {
    const owner = view.displayName;
    const stats = withQuery(`${STATS_CARD}/`, {
      username: view.githubUsername,
      show_icons: 'true',
      bg_color: 'F3EDE1',
      title_color: '211E1A',
      text_color: '211E1A',
      icon_color: 'B24B2F',
      hide_border: 'true',
      border_radius: '0',
      count_private: 'true',
      include_all_commits: 'true',
    });
    const topLangs = withQuery(TOP_LANGS_CARD, {
      username: view.githubUsername,
      layout: 'compact',
      langs_count: '6',
      bg_color: 'F3EDE1',
      title_color: '211E1A',
      text_color: '211E1A',
      hide_border: 'true',
      border_radius: '0',
    });
    sections.push(
      [
        section('THE LEDGER'),
        `<p align="center">\n  ${imgTag({ src: stats, alt: `${owner}'s GitHub stats`, width: '49%' })}\n  ${imgTag({ src: topLangs, alt: `${owner}'s most used languages`, width: '49%' })}\n</p>`,
      ].join('\n\n'),
    );
  }

  // THE BACK PAGE
  if (view.gameSiteEnabled) {
    const backPage: string[] = [
      section('THE BACK PAGE'),
      '<h3 align="center">Game Site Online</h3>',
    ];
    if (view.gameSiteTagline) {
      backPage.push(`<p align="center"><em>${mdInline(view.gameSiteTagline)}</em></p>`);
    }
    const backLinks: string[] = [textLink(view.gameSiteUrl, 'Visit the site')];
    if (view.mailto) backLinks.push(textLink(view.mailto, 'Say hello'));
    backPage.push(`<p align="center">${backLinks.join(' · ')}</p>`);
    sections.push(backPage.join('\n\n'));
  }

  if (sections.length) {
    blocks.push(sections.join('\n\n---\n\n'));
  }

  if (view.closing) {
    blocks.push(
      [
        '---',
        '<p align="center">❖</p>',
        `<p align="center"><em>${mdInline(view.closing)}</em></p>`,
        '<p align="center"><sub>— FIN —</sub></p>',
      ].join('\n\n'),
    );
  }

  return blocks.join('\n\n') + '\n';
}

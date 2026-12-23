// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createFahadProfile } from '../data/fahad';
import { generateAllThemes } from './markdown';
import { renderPreviewHtml } from './preview';
import { THEME_IDS } from './themes/meta';

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('preview renderer', () => {
  const outputs = generateAllThemes(createFahadProfile());

  it('keeps heading and table structure for every theme', () => {
    for (const theme of THEME_IDS) {
      const doc = parse(renderPreviewHtml(outputs[theme]));
      expect(doc.querySelectorAll('h2').length, `${theme}: headings`).toBeGreaterThanOrEqual(2);
      expect(doc.querySelectorAll('table').length, `${theme}: tables`).toBeGreaterThanOrEqual(1);
      expect(doc.querySelectorAll('img').length, `${theme}: images`).toBeGreaterThan(1);

      doc.querySelectorAll('img').forEach((img) => {
        expect(img.getAttribute('alt')).toBeTruthy();
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(img.getAttribute('src')).toMatch(/^https:\/\//);
      });

      doc.querySelectorAll('a').forEach((anchor) => {
        const href = anchor.getAttribute('href') ?? '';
        expect(href).toMatch(/^(https?:\/\/|mailto:)/);
        expect(anchor.getAttribute('target')).toBe('_blank');
        expect(anchor.getAttribute('rel')).toContain('noopener');
      });

      expect(doc.querySelector('[style],[class],[id]')).toBeNull();
    }
  });

  it('keeps the dark and light hero picture sources', () => {
    const doc = parse(renderPreviewHtml(outputs.cosmic));
    const sources = doc.querySelectorAll('picture source');
    expect(sources.length).toBe(2);
    sources.forEach((source) => {
      expect(source.getAttribute('srcset')).toMatch(/^https:\/\//);
      expect(source.getAttribute('media')).toMatch(/^\(prefers-color-scheme:/);
    });
  });

  it('removes dangerous HTML, scripts and URLs', () => {
    const hostile = [
      '## Hello',
      '',
      '<img src="x" onerror="alert(1)" alt="bad image">',
      '',
      '<script>alert(1)</script>',
      '',
      '[bad link](javascript:alert(1))',
      '',
      '<a href="https://ok.example" onclick="alert(2)">safe</a>',
      '',
      '<iframe src="https://evil.example"></iframe>',
      '',
      '<p style="color:red" class="x">text</p>',
    ].join('\n');

    const doc = parse(renderPreviewHtml(hostile));

    expect(doc.querySelector('script')).toBeNull();
    expect(doc.querySelector('iframe')).toBeNull();
    expect(doc.querySelector('[onerror]')).toBeNull();
    expect(doc.querySelector('[onclick]')).toBeNull();
    expect(doc.querySelector('[style]')).toBeNull();
    expect(doc.querySelector('[class]')).toBeNull();

    const safeLink = Array.from(doc.querySelectorAll('a')).find(
      (anchor) => anchor.textContent === 'safe',
    );
    expect(safeLink?.getAttribute('href')).toBe('https://ok.example');
    expect(safeLink?.getAttribute('target')).toBe('_blank');

    const badLink = Array.from(doc.querySelectorAll('a')).find(
      (anchor) => anchor.textContent === 'bad link',
    );
    expect(badLink?.hasAttribute('href')).toBe(false);

    const image = doc.querySelector('img');
    expect(image?.hasAttribute('onerror')).toBe(false);
    expect(image?.getAttribute('alt')).toBe('bad image');
    expect(image?.getAttribute('loading')).toBe('lazy');
  });
});

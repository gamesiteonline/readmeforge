// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createFahadProfile } from '../data/fahad';
import { createZip } from './zip';
import { getPreviewCss } from './previewCss';
import { getSystemPreviewCss } from './themePreviewCss';
import { generateReadme } from './markdown';
import { SYSTEM_THEMES, SYSTEM_BY_ID } from './themes/system';
import { CLASSIC_THEMES, THEMES, THEME_IDS } from './themes/meta';
import { ASSET_KINDS, generateThemeAssets, generateThemeBanner, assetFileName } from './svgAssets';
import type { Profile } from './types';

const FAHAD = createFahadProfile();
const SYSTEM_FONT_RE = /^(Arial, Helvetica, sans-serif|Georgia, 'Times New Roman', serif|'Courier New', Courier, monospace|Impact, 'Arial Black', sans-serif)$/;

function parseSvg(svg: string): Document {
  return new DOMParser().parseFromString(svg, 'image/svg+xml');
}

describe('theme library', () => {
  it('keeps Cosmic Void first and default with Fahad available', () => {
    expect(THEMES[0].id).toBe('cosmic');
    expect(THEMES[0].name).toBe('Cosmic Void');
    expect(CLASSIC_THEMES.map((theme) => theme.id)).toEqual([
      'cosmic',
      'brutalist',
      'terminal',
      'editorial',
      'botanical',
      'neon',
    ]);
  });

  it('offers 100 complete themes with the requested names', () => {
    expect(THEME_IDS.length).toBe(100);
    expect(new Set(THEME_IDS).size).toBe(THEME_IDS.length);
    const names = THEMES.map((theme) => theme.name);
    for (const required of ['Blueprint', 'Pixel Quest', 'Film Noir', 'Solar', 'Neubrutalism']) {
      expect(names, `required theme ${required}`).toContain(required);
    }
    for (const theme of THEMES) {
      expect(theme.palette.length).toBe(3);
    }
    for (const spec of SYSTEM_THEMES) {
      expect(spec.family.length).toBeGreaterThan(0);
      expect(spec.pack.id.length).toBeGreaterThan(0);
      expect(spec.pack.bg).toMatch(/^#/);
      expect(SYSTEM_FONT_RE.test('Arial, Helvetica, sans-serif')).toBe(true);
    }
  });

  it('combines multiple layout families with multiple palettes and packs', () => {
    const families = new Set(SYSTEM_THEMES.map((spec) => spec.family));
    const packs = new Set(SYSTEM_THEMES.map((spec) => spec.pack.id));
    expect(families.size).toBeGreaterThanOrEqual(27);
    expect(packs.size).toBeGreaterThanOrEqual(90);
    expect(SYSTEM_BY_ID.neubrutalism.family).toBe('neubrutal');
    expect(SYSTEM_BY_ID.blueprint.family).toBe('blueprint');
  });

  it('gives every theme its own poster banner', () => {
    const banners = new Set(THEME_IDS.map((id) => generateThemeBanner(id, FAHAD)));
    expect(banners.size).toBe(THEME_IDS.length);
    for(const banner of banners) expect(parseSvg(banner).querySelector('parsererror')).toBeNull();
  });

  it('gives every theme a non-empty preview stylesheet', () => {
    for (const id of THEME_IDS) {
      const spec = SYSTEM_BY_ID[id];
      const css = spec ? getSystemPreviewCss(spec) : getPreviewCss(id);
      expect(css.length, `${id}: preview css`).toBeGreaterThan(300);
      expect(css, `${id}: no script tags`).not.toMatch(/<\/?script/i);
    }
  });
});

describe('SVG asset generator', () => {
  it('generates five well-formed SVG files per layout theme', () => {
    for (const spec of SYSTEM_THEMES) {
      const assets = generateThemeAssets(spec.id, FAHAD);
      expect(assets.length, `${spec.id}: asset count`).toBe(ASSET_KINDS.length);
      expect(assets.map((asset) => asset.filename)).toEqual(
        ASSET_KINDS.map((kind) => assetFileName(spec.id, kind)),
      );
      for (const asset of assets) {
        expect(asset.svg, `${spec.id}: svg root`).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
        expect(asset.svg, `${spec.id}: no scripts`).not.toMatch(/<script/i);
        expect(asset.svg, `${spec.id}: no style tags`).not.toMatch(/<style/i);
        expect(asset.svg, `${spec.id}: no style attr`).not.toMatch(/\sstyle=/i);
        expect(asset.svg, `${spec.id}: no external links`).not.toMatch(/href=|url\(http/i);
        expect(asset.svg, `${spec.id}: no web fonts`).not.toMatch(/@import|@font-face|fonts\.googleapis|fonts\.gstatic|fontsource/i);
        expect(asset.svg, `${spec.id}: no event handlers`).not.toMatch(/\son[a-z]+\s*=/i);
        for (const match of asset.svg.matchAll(/font-family="([^"]+)"/g)) {
          expect(SYSTEM_FONT_RE.test(match[1]), `${spec.id}: system font ${match[1]}`).toBe(true);
        }
        const doc = parseSvg(asset.svg);
        expect(doc.querySelector('parsererror'), `${spec.id}: ${asset.filename} parses`).toBeNull();
        expect(doc.documentElement.tagName.toLowerCase()).toBe('svg');
        expect(doc.querySelectorAll('text').length, `${spec.id}: text present`).toBeGreaterThan(0);
      }
      const banner = generateThemeBanner(spec.id, FAHAD);
      expect(banner).toContain('<svg');
      expect(banner).toBe(assets[0].svg);
    }
  });

  it('generates a matching original signature cover for each classic theme', () => {
    for (const theme of CLASSIC_THEMES) {
      const assets=generateThemeAssets(theme.id,FAHAD); expect(assets).toHaveLength(1); expect(assets[0].filename).toBe(assetFileName(theme.id,'banner')); expect(generateReadme(theme.id,FAHAD)).toContain(assets[0].filename); expect(parseSvg(assets[0].svg).querySelector('parsererror')).toBeNull();
    }
  });

  it('escapes user content inside SVG files', () => {
    const hostile: Profile = {
      ...createFahadProfile(),
      name: '<script>alert("x")</script>',
      title: '</text><script>alert(1)</script>',
      role: 'A & B <tag>',
      bio: 'Quote " and apostrophe \' plus <svg onload=alert(1)>',
      projects: [{ id: 'x', name: 'P<1>', description: 'D & D', link: '', progress: 50 }],
      skills: ['<b>Bad</b>', 'R&D'],
    };
    for (const spec of SYSTEM_THEMES) {
      for (const asset of generateThemeAssets(spec.id, hostile)) {
        expect(asset.svg).not.toContain('<script');
        expect(asset.svg).not.toMatch(/<svg[^>]*onload/i);
        expect(asset.svg).toContain('&lt;');
        const doc = parseSvg(asset.svg);
        expect(doc.querySelector('parsererror'), `${spec.id}: ${asset.filename}`).toBeNull();
        expect(doc.querySelector('script')).toBeNull();
      }
    }
  });

  it('points READMEs at raw GitHub URLs and respects the editable base path', () => {
    for (const spec of SYSTEM_THEMES) {
      const markdown = generateReadme(spec.id, FAHAD);
      const base = 'https://raw.githubusercontent.com/gamesiteonline/gamesiteonline/main/assets/readme/';
      for (const kind of ASSET_KINDS) {
        const expected = `${base}${assetFileName(spec.id, kind)}`;
        expect(markdown, `${spec.id}: ${kind} url`).toContain(expected);
      }
      expect(markdown, `${spec.id}: no raw svg markup`).not.toContain('<svg');
      expect(markdown, `${spec.id}: no style tags`).not.toMatch(/<style/i);
    }

    const custom: Profile = {
      ...FAHAD,
      assetBasePath: 'https://cdn.example.com/readme/assets',
    };
    const blueprint = generateReadme('blueprint', custom);
    expect(blueprint).toContain('https://cdn.example.com/readme/assets/blueprint-banner.svg');
    expect(blueprint).not.toContain('raw.githubusercontent.com/gamesiteonline/gamesiteonline');
    expect(generateReadme('neubrutalism', custom)).toContain(
      'https://cdn.example.com/readme/assets/neubrutalism-connect.svg',
    );
  });
});

describe('SVG zip download', () => {
  it('builds a stored zip that contains the asset paths and svg text', () => {
    const assets = generateThemeAssets('neubrutalism', FAHAD);
    const zip = createZip(
      assets.map((asset) => ({ name: `assets/readme/${asset.filename}`, data: asset.svg })),
    );
    expect(Array.from(zip.slice(0, 4))).toEqual([0x50, 0x4b, 0x03, 0x04]);
    const text = new TextDecoder().decode(zip);
    for (const asset of assets) {
      expect(text).toContain(`assets/readme/${asset.filename}`);
    }
    expect(text).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(text).toContain('assets/readme/neubrutalism-banner.svg');
  });
});

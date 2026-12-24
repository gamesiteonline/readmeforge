// @vitest-environment jsdom
import { describe,expect,it } from 'vitest';
import { createFahadProfile } from '../data/fahad';
import { blankProfile, makeCompleteKit } from './workspace';
import { generateGitHubReadme } from './githubExport';
import { generateHostedThemeAssets, generateThemeAssets, HOSTED_ART_BASE, KIT_ART_BASE } from './svgAssets';
import { THEME_IDS } from './themes/meta';
import { applyPreviewDocument, renderPreviewHtml } from './preview';

const profile=createFahadProfile();
const parse=(html:string)=>new DOMParser().parseFromString(html,'text/html');
describe('GitHub-compatible exports',()=>{
  for (const theme of THEME_IDS) it(`${theme}: hosted artwork is real and portable`,()=>{
    const title=generateGitHubReadme(theme,profile,'hosted');
    const assets=generateHostedThemeAssets(theme);
    const doc=parse(renderPreviewHtml(title));
    const images=Array.from(doc.querySelectorAll('img'));
    expect(images.length).toBe(assets.length);
    expect(new Set(images.map(img=>img.getAttribute('src')))).toEqual(new Set(assets.map(a=>HOSTED_ART_BASE+a.filename)));
    expect(title).not.toMatch(/readmeforge\.invalid|<style\b|style=|<picture|<script|data:image|raw\.githubusercontent\.com/);
    expect(doc.body.textContent).toContain(profile.name);
    expect(doc.body.textContent).toContain(profile.bio);
    expect(doc.body.textContent?.toLowerCase()).toContain(profile.role.toLowerCase());
    for(const item of profile.projects) expect(doc.body.textContent).toContain(item.name);
    for(const item of assets) {
      const svg=new DOMParser().parseFromString(item.svg,'image/svg+xml');
      expect(svg.querySelector('parsererror')).toBeNull();
      expect(svg.querySelector('script,foreignObject,style')).toBeNull();
      expect(item.svg).not.toContain(profile.name);
      expect(item.svg).not.toContain(profile.email);
    }
  });
  for(const theme of THEME_IDS)it(`${theme}: kit Markdown references its exact ZIP files`,()=>{
    const assets=generateThemeAssets(theme,profile);
    const md=generateGitHubReadme(theme,profile,'kit');
    const doc=parse(renderPreviewHtml(md));
    const images=Array.from(doc.querySelectorAll('img'));
    expect(images.length).toBe(assets.length);
    expect(new Set(images.map(img=>img.getAttribute('src')))).toEqual(new Set(assets.map(a=>KIT_ART_BASE+a.filename)));
    const zip=new TextDecoder().decode(makeCompleteKit(md,assets));
    for (const asset of assets) expect(zip).toContain('assets/readme/'+asset.filename);
    expect(md).not.toContain(HOSTED_ART_BASE);
  });
  it('does not invent a GitHub repo for a blank user',()=>{
    const md=generateGitHubReadme('neubrutalism',blankProfile());
    expect(md).toContain(HOSTED_ART_BASE+'neubrutalism-banner.svg');
    expect(md).not.toContain('username/username/main');
  });
  it('reads the actual same artwork and GitHub colors in both preview modes',()=>{
    const doc=parse('<html><head></head><body><main id="readme-root"></main></body></html>');
    const assets=generateHostedThemeAssets('neubrutalism');
    const md=generateGitHubReadme('neubrutalism',profile);
    applyPreviewDocument(doc,'neubrutalism',md,assets,true);
    const img=doc.querySelector('img');
    expect(img?.getAttribute('src')).toBe('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(assets[0].svg));
    expect(doc.querySelector('style')?.textContent).toContain('#0d1117');
    applyPreviewDocument(doc,'neubrutalism',md,assets,false);
    expect(doc.querySelector('style')?.textContent).toContain('#ffffff');
    expect(doc.querySelector('img')?.getAttribute('src')).toBe('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(assets[0].svg));
  });
});

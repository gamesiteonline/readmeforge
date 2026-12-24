import { generateReadme } from './markdown';
import { generateHostedThemeAssets, generateThemeAssets, HOSTED_ART_BASE, KIT_ART_BASE } from './svgAssets';
import type { Profile, ThemeId } from './types';
import { getView } from './view';
import { mdInline, escapeHtml } from './format';

export type ExportMode = 'hosted' | 'kit';
const GENERATOR_BASE = 'https://readmeforge.invalid/assets/';
const escapeMarkdownAlt = (alt:string) => alt.replace(/[\[\]\\]/g,'\\$&');
const getAttr = (tag:string, attr:string) => tag.match(new RegExp('\\b'+attr+'="([^"]*)"'))?.[1] ?? '';
const safeArtName = (src:string, names:Set<string>) => {
  if(!src.startsWith(GENERATOR_BASE)) return '';
  const name=src.slice(GENERATOR_BASE.length);
  return names.has(name)?name:'';
};

/** The two real export modes never guess the target repo, and never use styling
 * GitHub strips. Unreliable third-party dynamic images become readable text or links.
 * The personalized mode references files bundled in the same ZIP. */
export function generateGitHubReadme(theme:ThemeId,profile:Profile,mode:ExportMode='hosted'):string {
  const view=getView(profile);
  const base = mode==='hosted'?HOSTED_ART_BASE:KIT_ART_BASE;
  const names=new Set((mode==='hosted'?generateHostedThemeAssets(theme):generateThemeAssets(theme,profile)).map(a=>a.filename));
  let raw=generateReadme(theme,{...profile,assetBasePath:GENERATOR_BASE});
  // Legacy dynamic hero is not needed: the selected cover and real Markdown identity are present.
  raw=raw.replace(/<picture\b[\s\S]*?<\/picture>/gi,'');
  // Render actual links rather than relying on third-party badge servers.
  raw=raw.replace(/<a\b([^>]*)>\s*(<img\b[^>]*\/?>)\s*<\/a>/gi,(all,attrs:string,img:string)=>{
    if(safeArtName(getAttr(img,'src'),names)) return all;
    const alt=getAttr(img,'alt')||'Visit link';
    return '<a'+attrs+'>'+alt+'</a> &nbsp; ';
  });
  let linkedStats=false;
  raw=raw.replace(/<img\b[^>]*>/gi,(tag:string)=>{
    const src=getAttr(tag,'src'),alt=getAttr(tag,'alt');
    const name=safeArtName(src,names);
    if(name){
      const artworkAlt=mode==='hosted'?name.replace(/\.svg$/,'').replaceAll('-',' '):alt;
      // Real Markdown image syntax makes relative paths portable on GitHub.
      return '!['+escapeMarkdownAlt(artworkAlt)+']('+base+name+')';
    }
    // Skill images carry meaningful alternative text, while charts and decorative
    // banners cannot promise data that was not actually fetched.
    if(/github stats|github streak|github activity graph|contribution graph|activity graph/i.test(alt)) {
      if(linkedStats||!view.githubUsername)return ' ';
      linkedStats=true;
      return '<a href="https://github.com/'+escapeHtml(view.githubUsername)+'">View live GitHub activity</a>';
    }
    if(/shields\.io|skillicons\.dev/i.test(src))return '<code>'+alt.replace(/ badge$/i,'')+'</code> &nbsp; ';
    return ' ';
  });
  // Markdown syntax within an HTML paragraph is not parsed by GitHub. Move each
  // standalone art image out of the paragraph; preserve native Markdown tables.
  raw=raw.replace(/<p\b[^>]*>\s*(!\[[^\n]*\]\([^\n]*\))\s*<\/p>/g,'$1');
  raw=raw.replace(/<p\b[^>]*>\s*(?:&nbsp;\s*)*<\/p>/g,'');
  // Cosmic's original identity lived in a third-party hero. Make it actual
  // native text so it remains accessible even with all images disabled.
  if(theme==='cosmic'){
    const identityTitle = mdInline(view.displayName);
    const identityRole = mdInline(view.role);
    raw=raw.replace(/(!\[[^\n]*\]\([^\n]*\))/, '$1\n\n# '+identityTitle+(identityRole?'\n\n**'+identityRole+'**':''));
  }
  if(theme==='botanical' && view.role) raw=raw.replace(/(!\[[^\n]*\]\([^\n]*\))/,'$1\n\n**'+mdInline(view.role)+'**');
  if(!linkedStats && view.githubUsername) raw += '\n\n[View live GitHub activity](https://github.com/'+view.githubUsername+')\n';
  return raw.replace(/\n{3,}/g,'\n\n').trim()+'\n';
}

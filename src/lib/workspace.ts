import type { Profile, ThemeId } from './types';
import { THEME_BY_ID } from './themes/meta';
import type { ThemeAsset } from './svgAssets';
import { createZip } from './zip';

export const DRAFT_KEY = 'readmeforge.v2.draft';
export const FAVORITES_KEY = 'readmeforge.v2.favorites';
export function blankProfile(): Profile {
  return {name:'',username:'',title:'',role:'',bio:'',email:'',website:'',githubUrl:'',xUrl:'',linkedinUrl:'',skills:[],projects:[],now:'',next:'',openTo:'',closing:'',gameSiteEnabled:false,gameSiteUrl:'',gameSiteTagline:'',assetBasePath:''};
}
const textKeys = ['name','username','title','role','bio','email','website','githubUrl','xUrl','linkedinUrl','now','next','openTo','closing','gameSiteUrl','gameSiteTagline','assetBasePath'] as const;
export type Workspace = {profile: Profile;theme: ThemeId};
export function parseWorkspace(raw: string): Workspace {
  if (raw.length > 512_000) throw new Error('Profile file is too large (512 KB maximum).');
  const input = JSON.parse(raw);
  if (!input || typeof input !== 'object' || !input.profile || typeof input.profile !== 'object' || !Object.hasOwn(THEME_BY_ID,input.theme)) throw new Error('Invalid ReadmeForge workspace.');
  const p = input.profile, profile=blankProfile();
  for (const key of textKeys) if (typeof p[key] === 'string') profile[key] = p[key].slice(0, key === 'bio' ? 3000 : 1000);
  profile.gameSiteEnabled = p.gameSiteEnabled === true;
  if(Array.isArray(p.skills)) profile.skills = p.skills.filter((x:unknown)=>typeof x==='string').map((x:string)=>x.slice(0,40)).slice(0,120);
  if(Array.isArray(p.projects)) profile.projects=p.projects.slice(0,50).filter((x:unknown)=> x && typeof x==='object').map((x:Record<string,unknown>,i:number)=>({id:'imported-'+i,name:typeof x.name==='string'?x.name.slice(0,160):'',description:typeof x.description==='string'?x.description.slice(0,1500):'',link:typeof x.link==='string'?x.link.slice(0,1000):'',progress:typeof x.progress==='number'&&Number.isFinite(x.progress)?Math.round(Math.min(100,Math.max(0,x.progress))):undefined}));
  return {profile,theme:input.theme};
}
export function readSavedDraft(storage: Pick<Storage,'getItem'>): Workspace | null {
  try { const raw=storage.getItem(DRAFT_KEY); return raw ? parseWorkspace(raw) : null; } catch { return null; }
}
export function readFavorites(storage: Pick<Storage,'getItem'>): string[] {
  try { const v=JSON.parse(storage.getItem(FAVORITES_KEY) || '[]'); return Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&Object.hasOwn(THEME_BY_ID,x)))]:[]; } catch {return [];}
}
export function makeCompleteKit(markdown: string, assets: ThemeAsset[]): Uint8Array<ArrayBuffer> {
  return createZip([{name:'README.md',data:markdown},...assets.map(a=>({name:'assets/readme/'+a.filename,data:a.svg})),{name:'INSTALL.txt',data:'Upload README.md at the root of your public GitHub profile repository (username/username). Upload the assets/readme folder as provided. If using a custom SVG base URL, host the SVGs in that exact location instead. Commit both the README and assets. Third-party stats cards may be unavailable temporarily. No login or tokens needed to produce this kit.\n'}]);
}

// @vitest-environment jsdom
import {describe,it,expect} from 'vitest';
import {BLUEPRINTS,PALETTES,COMPOSITIONS,PRESETS,SHAPES,BLOCK_GROUPS,makeBlock,presetBlocks} from './forgePresets';
import {renderForge,initialDocument,forgeZip,parseDesign,moveBlock,validateDocument} from './forgeStudio';
import {allHostedCovers,FORGE_BASE} from './forgeArt';
import {renderPreviewHtml,applyPreviewDocument} from './preview';
import {createFahadProfile} from '../data/fahad';
import {blankProfile} from './workspace';
import {TECH_CATALOG} from './forgeTech';
import {automationFiles} from './forgeWorkflows';

const p=createFahadProfile();
const parse=(s:string)=>new DOMParser().parseFromString(s,'text/html');
const xml=(s:string)=>new DOMParser().parseFromString(s,'image/svg+xml');
const files=(zip:Uint8Array)=>{
 const r=new Map<string,string>(),v=new DataView(zip.buffer,zip.byteOffset,zip.byteLength),decoder=new TextDecoder();
 for(let i=0;i+30<=zip.length&&v.getUint32(i,true)===0x04034b50;){
  const size=v.getUint32(i+18,true),nameLength=v.getUint16(i+26,true),extra=v.getUint16(i+28,true);
  const n=decoder.decode(zip.slice(i+30,i+30+nameLength)),o=i+30+nameLength+extra;
  expect(r.has(n)).toBe(false);r.set(n,decoder.decode(zip.slice(o,o+size)));i=o+size;
 }
 return r;
};
describe('Studio 3.0',()=>{
 it('provides 25 blueprints, 100 distinct structural arrangements and 1,000 labeled presets',()=>{
  expect(BLUEPRINTS).toHaveLength(25);expect(PALETTES).toHaveLength(10);expect(COMPOSITIONS).toHaveLength(4);
  expect(new Set(PRESETS.map(x=>x.id)).size).toBe(1000);
  const signatures=BLUEPRINTS.flatMap(b=>COMPOSITIONS.map(c=>JSON.stringify(presetBlocks(b,c.id).map(x=>[x.kind,x.style,x.title]))));
  expect(new Set(signatures).size).toBe(100);
  expect(TECH_CATALOG.length).toBeGreaterThan(378);
 });
 it('all hosted covers are independent SVGs without personal details or script',()=>{
  const covers=allHostedCovers();expect(covers.length).toBe(250);expect(new Set(covers.map(x=>x.filename)).size).toBe(250);
  for(const c of covers){const svg=xml(c.svg);expect(svg.querySelector('parsererror,script,foreignObject,style')).toBeNull();expect(c.svg).not.toContain(p.email);}
 });
 for(const b of BLUEPRINTS) for(const c of COMPOSITIONS)it(`${b.id} ${c.id} produces portable, structurally correct output`,()=>{
  const d=initialDocument(b.id,c.id,'sun');
  for(const palette of PALETTES){
   d.palette=palette.id;const out=renderForge(p,d,'copy');const doc=parse(renderPreviewHtml(out.markdown));
   expect(doc.querySelector('h1')?.textContent).toContain(p.name);
   expect(out.markdown).not.toMatch(/<script|<style|\bstyle=|javascript:/i);
   expect(out.external).toHaveLength(0);
   for(const img of doc.querySelectorAll('img')){expect(img.getAttribute('alt')).toBeTruthy();expect(img.getAttribute('src')).toMatch(new RegExp('^'+FORGE_BASE));expect(out.assets.some(a=>img.getAttribute('src')===FORGE_BASE+a.filename)).toBe(true);}
  }
  const kit=renderForge(p,d,'kit'),zip=files(forgeZip(p,d,'kit')); const html=parse(renderPreviewHtml(kit.markdown));
  expect(zip.get('README.md')).toBe(kit.markdown);
  for(const img of html.querySelectorAll('img')){expect(img.getAttribute('alt')).toBeTruthy();expect(zip.has(img.getAttribute('src')!.slice(2))).toBe(true);}
  for(const a of kit.assets)expect(xml(a.svg).querySelector('parsererror,script,foreignObject,style')).toBeNull();
 });
 it('supports all block kinds; blank profile omits unavailable dynamic data',()=>{
  const d=initialDocument();d.blocks=Object.values(BLOCK_GROUPS).flat().map((k,i)=>makeBlock(k,'b-'+i));
  d.blocks.forEach(b=>{if(['architecture','features','timeline','license','markdown','details','install','usage','code','roadmap'].includes(b.kind))b.body='First step\nSecond step';if(['gallery','blog','donate','contact'].includes(b.kind))b.body='Example | https://example.com';});
  expect(renderForge(blankProfile(),d,'copy').markdown).not.toContain('undefined');
  const live=renderForge(p,d,'live'),z=files(forgeZip(p,d,'live'));
  expect(live.live&&live.game&&live.snake).toBe(true);
  expect(z.has('.github/workflows/readmeforge-refresh.yml')).toBe(true);
  expect(z.has('.github/workflows/readmeforge-game.yml')).toBe(true);
  for(const path of Array.from(live.markdown.matchAll(/\.\/assets\/readme\/[a-z0-9-]+\.svg/g),m=>m[0].slice(2)))expect(z.has(path),path).toBe(true);
  expect(live.external.length).toBeGreaterThan(0);
  expect(live.warnings.join(' ')).toContain('Optional external');
 });
 it('preview chooses matching local picture art in both appearances',()=>{
  const d=initialDocument();d.blocks=[makeBlock('full-art','b-1')];const out=renderForge(p,d,'kit');
  const doc=parse('<html><head></head><body><main id="readme-root"></main></body></html>');
  applyPreviewDocument(doc,'forge3',out.markdown,out.assets,true);
  expect(doc.querySelector('img')?.getAttribute('src')).toContain(encodeURIComponent(out.assets.find(a=>a.filename.includes('-dark'))!.svg));
  applyPreviewDocument(doc,'forge3',out.markdown,out.assets,false);
  expect(doc.querySelector('img')?.getAttribute('src')).toContain(encodeURIComponent(out.assets.find(a=>a.filename.includes('-light'))!.svg));
 });
 it('does not execute hostile user text, generated URLs or malformed saved state',()=>{
  const d=initialDocument();d.header='<script>alert(1)</script>';d.blocks.push({...makeBlock('markdown','b-e'),body:'<img src=x onerror=alert(1)> **Hi**',url:'javascript:alert(2)'});
  d.blocks.push({...makeBlock('gallery','b-g'),body:'bad | javascript:alert(2)'});
  const r=renderForge({...p,name:'<script>evil</script>',bio:'<style>evil</style>'},d,'kit'),doc=parse(renderPreviewHtml(r.markdown));
  expect(doc.querySelector('script,style,[onerror],[onclick]')).toBeNull();expect(r.markdown).not.toContain('javascript:');
  for(const a of r.assets)expect(xml(a.svg).querySelector('script,style')).toBeNull();
  expect(()=>validateDocument({blueprint:'__proto__'})).toThrow();
  expect(parseDesign(JSON.stringify({profile:p,document:d})).document.blocks.length).toBe(d.blocks.length);
  const improved=moveBlock(d.blocks,0,1);expect(improved[1]).toBe(d.blocks[0]);expect(d.blocks[0]).not.toBe(improved[0]);
 });
 it('renders selectable art shapes, safe custom gradients and animated footer assets',()=>{
  const d=initialDocument();d.mode='kit';d.gradient=true;d.animate=true;d.motion='twinkle';d.customBg='#111111';d.customInk='#eeeeee';d.blocks=[makeBlock('cover','b-a'),makeBlock('footer-art','b-b')];
  for(const shape of SHAPES){d.shape=shape;const r=renderForge(p,d);expect(r.assets.length).toBe(2);for(const a of r.assets){expect(xml(a.svg).querySelector('parsererror,script,style,foreignObject')).toBeNull();expect(a.svg).toContain('linearGradient');expect(a.svg).toContain('<animate');}}
 });
 it('keeps broken shared trophy and graph services out of exports',()=>{
  const d=initialDocument();d.blocks=[makeBlock('trophy','b-a'),makeBlock('graph','b-b'),makeBlock('top-repos','b-c')];const copy=renderForge(p,d,'copy');expect(copy.external).toHaveLength(0);const r=renderForge(p,d,'live');expect(r.live).toBe(true);const z=files(forgeZip(p,d,'live'));for(const file of ['forge-trophies.svg','forge-activity.svg','forge-top-repos.svg']){expect(r.markdown).toContain(file);expect(z.has('assets/readme/'+file)).toBe(true);}
 });
 it('workflow uses pinned action commits and validates event input without shell interpolation',()=>{
  const f=automationFiles('gamesiteonline',true,true,true);
  const yaml=f.filter(x=>x.name.endsWith('.yml')).map(x=>x.data).join('\n');
  expect(yaml).toMatch(/actions\/checkout@[a-f0-9]{40}/);expect(yaml).toMatch(/Platane\/snk\/svg-only@[a-f0-9]{40}/);
  expect(yaml).not.toContain('run: ${{ github.event.issue.title }}');
  expect(f.find(x=>x.name.endsWith('/game.py'))?.data).toContain('re.fullmatch');
 });
});

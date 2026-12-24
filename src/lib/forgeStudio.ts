import { BLUEPRINTS, PALETTES, COMPOSITIONS, BLOCK_LABELS, presetBlocks, type Block, type Composition, type Treatment, type Width } from './forgePresets';
import { FORGE_BASE, LOCAL_BASE, hostedCover, customCover, infoCard, identityBoard, badgeAsset } from './forgeArt';
import { escapeHtml, mdInline, mdHref, normalizeHttpUrl, normalizeUsername, codeBlock, withQuery, imgTag, typingUrl, badgeUrl, progressBar } from './format';
import { lookupSkill, iconUrl } from './skills';
import { getView } from './view';
import { parseWorkspace } from './workspace';
import { createZip, type ZipFile } from './zip';
import type { Profile } from './types';
import type { ThemeAsset } from './svgAssets';
import { automationFiles, initialGameBoard } from './forgeWorkflows';
export type ForgeMode='copy'|'kit'|'live';
export interface ForgeDocument {blueprint:string;palette:string;composition:Composition;blocks:Block[];header:string;subtitle:string;shape:string;animate:boolean;height:number;align:'left'|'center';font:'sans'|'serif'|'mono';size:number;customBg:string;customInk:string;customAccent:string;customAccent2:string;gradient:boolean;motion:'pulse'|'fade'|'slide'|'twinkle';socials:string;mode:ForgeMode}
export const DOC_KEY='readmeforge.v3.design';
export const DRAFTS_KEY='readmeforge.v3.saved';
export const STYLES:Treatment[]=['native','list','table','card','code','tiles','story','fold','checklist','diagram','art'];
export const WIDTHS:Width[]=['full','medium','compact'];
export function initialDocument(blueprint='brutal',composition:Composition='signature',palette='sun'):ForgeDocument{
 const b=BLUEPRINTS.find(x=>x.id===blueprint)??BLUEPRINTS[0];return {blueprint:b.id,composition,palette,blocks:presetBlocks(b,composition),header:'',subtitle:'',shape:b.shape,animate:false,height:220,align:'left',font:'sans',size:40,customBg:'',customInk:'',customAccent:'',customAccent2:'',gradient:false,motion:'pulse',socials:'',mode:'kit'};
}
const str=(v:unknown,n=3000)=>typeof v==='string'?v.slice(0,n):'';
export function validateDocument(input:unknown):ForgeDocument {
 if(!input||typeof input!=='object')throw Error('Invalid design');
 const s=input as Partial<ForgeDocument>;const b=BLUEPRINTS.find(x=>x.id===s.blueprint);
 if(!b||!PALETTES.some(x=>x.id===s.palette)||!COMPOSITIONS.some(x=>x.id===s.composition)||!Array.isArray(s.blocks))throw Error('Invalid design');
 const d=initialDocument(b.id,s.composition,s.palette);d.mode=s.mode==='kit'||s.mode==='live'?s.mode:'copy';
 d.blocks=s.blocks.slice(0,60).filter((x):x is Block=>!!x&&typeof x==='object'&&Object.hasOwn(BLOCK_LABELS,x.kind)).map((x,i)=>({id:'b-'+i,kind:x.kind,title:str(x.title,100),body:str(x.body,5000),url:str(x.url,1000),style:STYLES.includes(x.style)?x.style:'native',width:WIDTHS.includes(x.width)?x.width:'full'}));
 d.header=str(s.header,160);d.subtitle=str(s.subtitle,200);d.shape=str(s.shape,40)||b.shape;d.animate=s.animate===true;d.height=Number.isFinite(s.height)?Math.max(150,Math.min(340,Number(s.height))):220;d.size=Number.isFinite(s.size)?Math.max(24,Math.min(58,Number(s.size))):40;d.align=s.align==='center'?'center':'left';d.font=s.font==='mono'||s.font==='serif'?s.font:'sans';d.socials=str(s.socials,5000);const hex=(x:unknown)=>typeof x==='string'&&/^#[0-9A-Fa-f]{6}$/.test(x)?x:''; d.customBg=hex(s.customBg);d.customInk=hex(s.customInk);d.customAccent=hex(s.customAccent);d.customAccent2=hex(s.customAccent2);d.gradient=s.gradient===true;d.motion=s.motion==='fade'||s.motion==='slide'||s.motion==='twinkle'?s.motion:'pulse';return d;
}
export function parseDesign(raw:string):{profile:Profile;document:ForgeDocument} {
 if(raw.length>512000)throw Error('Design exceeds 512 KB');const obj=JSON.parse(raw);
 return {profile:parseWorkspace(JSON.stringify({profile:obj.profile,theme:'cosmic'})).profile,document:obj.document?validateDocument(obj.document):obj.theme?initialDocument():validateDocument(obj.document)};
}
export function moveBlock(blocks:Block[],from:number,to:number):Block[]{if(from<0||to<0||from>=blocks.length||to>=blocks.length||from===to)return blocks;const copy=[...blocks];const [b]=copy.splice(from,1);copy.splice(to,0,b);return copy;}
const m=mdInline;
const url=(s:string)=>normalizeHttpUrl(s);
const link=(s:string,u:string)=>u?`[${m(s)}](${mdHref(u).replace(/</g,'%3C').replace(/>/g,'%3E')})`:m(s);
const lines=(s:string)=>s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,40);
const para=(s:string)=>s.split(/\n\s*\n/).map(m).filter(Boolean).join('\n\n');
const width=(b:Block)=>b.width==='compact'?'320':b.width==='medium'?'560':'840';
const image=(src:string,alt:string,w='840')=>imgTag({src,alt,width:w});
const centered=(s:string)=>`<p align="center">\n${s}\n</p>`;
const table=(heads:string[],rows:string[][])=>rows.length?`| ${heads.map(m).join(' | ')} |\n| ${heads.map(()=>':---').join(' | ')} |\n${rows.map(r=>'| '+r.join(' | ')+' |').join('\n')}`:'';
const head=(title:string)=>title?'## '+m(title)+'\n\n':'';
function listText(s:string){return lines(s).map(x=>'- '+m(x)).join('\n')}
function checkText(s:string){return lines(s).map(x=>{const done=/^\[x\]\s*/i.test(x);return '- ['+(done?'x':' ')+'] '+m(x.replace(/^\[(?:x| )\]\s*/i,''))}).join('\n')}
function contactRows(text:string):[string,string][] {return lines(text).map(s=>{const i=s.indexOf('|');return [i<0?'Link':s.slice(0,i).trim(),url(i<0?s:s.slice(i+1).trim())] as [string,string]}).filter(x=>x[1]);}
export interface ForgeResult {markdown:string;assets:ThemeAsset[];warnings:string[];external:string[];live:boolean;game:boolean;snake:boolean}
export function renderForge(profile:Profile,doc:ForgeDocument,mode:ForgeMode=doc.mode):ForgeResult {
 const b=BLUEPRINTS.find(x=>x.id===doc.blueprint)??BLUEPRINTS[0],basePalette=PALETTES.find(x=>x.id===doc.palette)??PALETTES[0],v=getView(profile);
 const validColor=(x:string,base:string)=>/^#[0-9a-f]{6}$/i.test(x)?x:base;const p=mode==='copy'?basePalette:{...basePalette,bg:validColor(doc.customBg,basePalette.bg),ink:validColor(doc.customInk,basePalette.ink),accent:validColor(doc.customAccent,basePalette.accent),accent2:validColor(doc.customAccent2,basePalette.accent2)};
 const assets:ThemeAsset[]=[],warnings:string[]=[],external:string[]=[],content:string[]=[];
 const kit=mode!=='copy';let live=false,game=false,snake=false,identity=false;
 const addAsset=(a:ThemeAsset,block:Block,alt=a.title)=>{if(!assets.some(x=>x.filename===a.filename))assets.push(a);return image((kit?LOCAL_BASE:FORGE_BASE)+a.filename,alt,width(block));};
 const add=(block:Block,s:string)=>{if(!s.trim())return;content.push(head(block.title)+s)};
 const wrapped=(block:Block,s:string,rows:string[]=[])=>{
  if(!s.trim())return '';
  if(block.style==='fold')return `<details>\n<summary>${escapeHtml(block.title||BLOCK_LABELS[block.kind])}</summary>\n\n${s}\n\n</details>`;
  if(block.style==='code')return head(block.title)+codeBlock(rows.length?rows.join('\n'):s.replace(/\*\*/g,''),'text');
  if((block.style==='art'||block.style==='card'||block.style==='tiles')&&kit&&rows.length){const art=infoCard(block,p,block.title||BLOCK_LABELS[block.kind],rows,b.shape);return head(block.title)+centered(addAsset(art,block,block.title+' — '+rows.join('; ')))+'\n\n'+s;}
  return head(block.title)+s;
 };
 const addWidget=(block:Block,src:string,alt:string,target?:string)=>{
  if(!src)return;external.push(new URL(src).hostname);
  add(block,centered(target?`<a href="${escapeHtml(target)}">${image(src,alt,width(block))}</a>`:image(src,alt,width(block)))+(target?'\n\n'+link('Open '+alt,target):''));
 };
 for(const block of doc.blocks){
  const k=block.kind,style=block.style;
  switch(k){
   case 'cover':{
    const art=kit?customCover(b,p,v,doc.shape,doc.header,doc.subtitle,doc.animate,doc.height,{align:doc.align,font:doc.font,size:doc.size,gradient:doc.gradient,motion:doc.motion}):hostedCover(b,p);
    content.push(centered(addAsset(art,block,kit?(doc.header||v.heroTitle)+' — '+(doc.subtitle||v.role):b.name+' artwork')));break;
   }
   case 'identity':{
    identity=true;const name=v.displayName,desc=v.role||v.title;
    let s='# '+m(name)+(desc?'\n\n**'+m(desc)+'**':'')+(v.githubUsername?'\n\n'+link('@'+v.githubUsername,'https://github.com/'+v.githubUsername):'');
    if(style==='code')s='# '+m(name)+'\n\n'+codeBlock(['> '+name,desc?'role: '+desc:'',v.githubUsername?'user: @'+v.githubUsername:''].filter(Boolean).join('\n'),'text');
    else if(style==='table')s='# '+m(name)+'\n\n'+table(['Field','Value'],[['Role',m(desc)],['GitHub',v.githubUsername?link('@'+v.githubUsername,'https://github.com/'+v.githubUsername):'']].filter(r=>r[1]));
    else if((style==='art'||style==='card')&&kit)s=centered(addAsset(infoCard(block,p,name,[desc,v.githubUsername?'@'+v.githubUsername:''].filter(Boolean),b.shape),block,name+' '+desc))+'\n\n'+s;
    if(block.body)s+='\n\n'+para(block.body);content.push(s);break;
   }
   case 'bio':{const body=block.body||v.bio;if(body)content.push(wrapped(block,style==='story'?'> '+m(body):para(body),[body]));break;}
   case 'status':{
    const r=[['Now',v.now],['Next',v.next],['Open to',v.openTo]].filter(x=>x[1]);if(block.body)r.push(['Note',block.body]);if(!r.length)break;
    const s=style==='table'?table(['Status','Details'],r.map(x=>x.map(m))):r.map(([label,value])=>(style==='checklist'?'- [ ] ':'- ')+'**'+label+'** — '+m(value)).join('\n');
    content.push(wrapped(block,s,r.map(x=>x.join(': '))));break;
   }
   case 'skills':case 'badges':case 'icons':{
    const skills=v.skills;if(!skills.length)break;
    let s=skills.map(x=>'`'+x.replace(/`/g,'')+'`').join(' · ');
    if(k==='icons'){const known=skills.map(x=>lookupSkill(x)).filter(x=>x!==null);const unknown=skills.filter(x=>!lookupSkill(x));if(known.length){external.push('skillicons.dev');s=centered(image(iconUrl(known.map(x=>x[0]),p.dark?'dark':'light'),skills.filter(x=>lookupSkill(x)).join(', '),width(block)))+(unknown.length?'\n\n'+unknown.map(m).join(' · '):'');}}else if(k==='badges'){if(kit){s=centered(skills.slice(0,120).map(label=>addAsset(badgeAsset(label,label,p),{...block,width:'compact'},label).replace('width="320"','width="116"')).join(' '));}else{s=centered(skills.slice(0,80).map(label=>{external.push('img.shields.io');return image(badgeUrl({message:label,color:p.accent.replace('#',''),style:'flat-square'}),label,'120')}).join(' '));}}
    else if(style==='table')s=table(['Technology','Technology'],Array.from({length:Math.ceil(skills.length/2)},(_,i)=>[m(skills[i*2]),m(skills[i*2+1]||'')]));
    else if(style==='tiles')s=skills.map(x=>'**'+m(x)+'**').join('  •  ');
    else if(style==='list')s=skills.map(x=>'- '+m(x)).join('\n');
    content.push(wrapped(block,s,skills));break;
   }
   case 'projects':case 'showcase':{
    const items=k==='showcase'?v.projects.slice(0,1):v.projects;
    if(!items.length&&!block.body&&!url(block.url))break;
    const rows=items.map(x=>[link(x.name,x.link),m(x.description),x.progress===undefined?'':x.progress+'%']);
    const project=(x:typeof items[number])=>`### ${link(x.name,x.link)}\n\n${m(x.description)}${x.progress!==undefined?'\n\n`'+progressBar(x.progress,8)+' '+x.progress+'%`':''}`;
    let s=style==='table'?table(['Project','Description','Progress'],rows):style==='tiles'?table(['Project showcase','Project showcase'],Array.from({length:Math.ceil(items.length/2)},(_,i)=>[items[i*2],items[i*2+1]].map(x=>x?link(x.name,x.link)+'<br>'+m(x.description):''))):style==='checklist'?items.map(x=>'- ['+(x.progress===100?'x':' ')+'] '+link(x.name,x.link)+' — '+m(x.description)).join('\n'):style==='list'||style==='native'?items.map(x=>'- **'+link(x.name,x.link)+'**'+(x.description?' — '+m(x.description):'')).join('\n'):items.map(project).join('\n\n');
    if(block.body)s+='\n\n'+para(block.body);if(url(block.url))s+='\n\n'+link('Open featured project',url(block.url));
    content.push(wrapped(block,s,items.map(x=>x.name+' — '+x.description)));break;
   }
   case 'contact':{
    const r=[['Website',v.website],['GitHub',v.github],['Email',v.mailto],['LinkedIn',v.linkedin],['X',v.x],...(v.gameSiteEnabled?[['GameSite Online',v.gameSiteUrl]]:[]),...contactRows(doc.socials),...contactRows(block.body)].filter(x=>x[1]);
    if(!r.length)break;
    const s=style==='table'?table(['Channel','Link'],r.map(([label,u])=>[m(label),link('Visit '+label,u)])):style==='list'?r.map(([label,u])=>'- '+link(label,u)).join('\n'):r.map(([label,u])=>link(label,u)).join(' · ');
    content.push(wrapped(block,s,r.map(([label])=>label)));break;
   }
   case 'activity':if(v.githubUsername)add(block,link('View real GitHub contributions and public repositories','https://github.com/'+v.githubUsername));break;
   case 'divider':content.push('---');break;
   case 'quote':if(block.body||v.closing)add(block,'> '+m(block.body||v.closing));break;
   case 'footer-art':{if(kit){const a=customCover(b,p,v,doc.shape,block.body||v.closing||'Thank you',block.title||'Closing',doc.animate,150,{align:doc.align,font:doc.font,size:28,gradient:doc.gradient,motion:doc.motion});content.push(centered(addAsset({...a,filename:'forge-footer-'+block.id+'.svg'},block,block.body||v.closing||'Thank you')));}else if(block.body||v.closing)content.push('---\n\n'+m(block.body||v.closing));break;}
   case 'footer':if(block.body||v.closing)content.push('---\n\n'+m(block.body||v.closing));break;
   case 'portrait':case 'gallery':case 'video':{
    const rows=k==='gallery'?contactRows(block.body):[[block.body||block.title,url(block.url)]];
    let out=rows.filter(x=>x[1]).map(([label,u])=>{if(k==='video'){const [title,thumbnail]=lines(label);const preview=url(thumbnail||'');if(preview){external.push(new URL(preview).hostname);return '<a href="'+escapeHtml(u)+'">'+image(preview,title||'Watch video',width(block))+'</a>\n\n'+link(title||'Watch video',u);}return link(label||'Watch video',u);}return image(u,label||block.title,width(block));}).join('\n\n');
    if(out){if(k!=='video')rows.filter(x=>x[1]).forEach(x=>external.push(new URL(x[1]).hostname));add(block,out);}break;
   }
   case 'timeline':case 'roadmap':case 'features':{
    const body=block.body||(k==='timeline'?([v.now,v.next].filter(Boolean).join('\n')):k==='roadmap'?v.next:'');if(!body)break;
    const s=style==='table'?table(['Milestone','Detail'],lines(body).map((x,i)=>[String(i+1),m(x)])):style==='checklist'||k==='roadmap'?checkText(body):style==='story'?lines(body).map((x,i)=>`**${String(i+1).padStart(2,'0')}** — ${m(x)}`).join('\n\n'):listText(body);
    content.push(wrapped(block,s,lines(body)));break;
   }
   case 'install':case 'usage':case 'code':{
    if(!block.body)break;const s=style==='list'?listText(block.body):style==='native'&&k==='usage'?para(block.body):codeBlock(block.body,'text');add(block,s);break;
   }
   case 'architecture':{
    if(!block.body)break; // User text is never injected as executable Mermaid or code.
    const nodes=lines(block.body);
    const s=style==='diagram'?codeBlock(nodes.map((n,i)=>i?'   ↓\n[ '+n+' ]':'[ '+n+' ]').join('\n'),'text'):listText(block.body);
    add(block,s);break;
   }
   case 'details':if(block.body)content.push(`<details>\n<summary>${escapeHtml(block.title||'More details')}</summary>\n\n${para(block.body)}\n\n</details>`);break;
   case 'release':case 'license':case 'markdown':case 'blog':case 'donate':{
    const u=url(block.url);const body=block.body;const s=(k==='blog'||k==='donate'?contactRows(body).map(([label,href])=>'- '+link(label,href)).join('\n'):para(body))+(u?'\n\n'+link(k==='release'?'Download / release':k==='donate'?'Support the creator':k==='license'?'Read license':'Learn more',u):'');
    if(s.trim())content.push(wrapped(block,s,body?[body]:[]));break;
   }
   case 'full-art':{
    if(kit){const light=identityBoard(p,v,false),dark=identityBoard(p,v,true);[light,dark].forEach(a=>{if(!assets.some(x=>x.filename===a.filename))assets.push(a)});
     add(block,`<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="${LOCAL_BASE+dark.filename}">\n  ${image(LOCAL_BASE+light.filename,v.displayName+' · '+v.role+' · '+v.skills.join(', '),width(block))}\n</picture>\n\n**${m(v.displayName)}**\n\n${m(v.bio)}`);}
    else add(block,'**'+m(v.displayName)+'**\n\n'+m(v.bio)+'\n\n'+v.skills.map(m).join(' · '));break;
   }
   case 'snake':{
    if(mode==='live'&&v.githubUsername){snake=true;add(block,`<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="${LOCAL_BASE}forge-snake-dark.svg">\n  ${image(LOCAL_BASE+'forge-snake.svg','Animated GitHub contribution snake',width(block))}\n</picture>\n\n`+link('GitHub contribution activity',v.github));}else{warnings.push('Contribution snake requires the Live workflow kit.');if(v.github)add(block,link('View contribution activity',v.github));}break;
   }
   case 'game':{
    if(mode==='live'&&v.githubUsername){game=true;if(!assets.some(x=>x.filename==='forge-game.svg'))assets.push({filename:'forge-game.svg',title:'Game board',svg:initialGameBoard()});add(block,image(LOCAL_BASE+'forge-game.svg','Tic-tac-toe board; numbered moves below',width(block))+'\n\nChoose an empty square: '+Array.from({length:9},(_,i)=>link(String(i+1),withQuery('https://github.com/'+v.githubUsername+'/'+v.githubUsername+'/issues/new',{title:'Forge game: move '+(i+1),body:'Play a move in the README game.'}))).join(' · ')+'\n\nThe included workflow validates moves and updates the board. '+link('Reset after game ends',withQuery('https://github.com/'+v.githubUsername+'/'+v.githubUsername+'/issues/new',{title:'Forge game: reset'}))+'');}
    else{warnings.push('The issue-based game requires the Live kit and an enabled issue tracker.');if(v.githubUsername)add(block,link('Explore profile repository issues','https://github.com/'+v.githubUsername+'/'+v.githubUsername+'/issues'));}break;
   }
   default:{
    const u=v.githubUsername;if(!u&&k!=='meme'&&k!=='typing'&&k!=='music'&&k!=='coding')break;
    const color=p.dark?'tokyonight':'default';
    const target=v.github||'https://github.com/';
    if(k==='stats'&&mode==='live'){live=true;add(block,image(LOCAL_BASE+'forge-public-stats.svg','Public GitHub counts (last successful refresh)',width(block))+'\n\n'+link('View live profile',target));break;}
    const statsBase='https://github-readme-stats.vercel.app/api';
    if(k==='stats')addWidget(block,withQuery(statsBase,{username:u,theme:color,show_icons:'true'}),'Public GitHub stats',target);
    else if(k==='languages')addWidget(block,withQuery(statsBase+'/top-langs/',{username:u,layout:'compact',theme:color}),'Top languages',target);
    else if(k==='streak')addWidget(block,withQuery('https://streak-stats.demolab.com/',{user:u,theme:p.dark?'dark':'default'}),'Contribution streak',target);
    else if(k==='trophy'){if(mode==='live'){live=true;add(block,image(LOCAL_BASE+'forge-trophies.svg','Public repository milestone awards',width(block))+'\n\n'+link('View GitHub profile and achievements',target));}else{warnings.push('Milestone trophies require Live kit; the old shared trophy service is unavailable.');add(block,link('View GitHub achievements',target));}}
    else if(k==='counter')addWidget(block,withQuery('https://komarev.com/ghpvc/',{username:u,color:p.accent.replace('#','')}),'Profile visitor requests',target);
    else if(k==='typing'){const l=lines(block.body||v.role||v.displayName).slice(0,5);addWidget(block,typingUrl({color:p.dark?'B8E7F1':'2066AC',lines:l,width:600}),l.join(' / '));}
    else if(k==='graph'){if(mode==='live'){live=true;add(block,image(LOCAL_BASE+'forge-activity.svg','Recent public GitHub events by day',width(block))+'\n\n'+link('View contributions',target));}else{warnings.push('Recent public-event chart requires Live kit; the shared graph endpoint is unavailable.');add(block,link('View GitHub activity',target));}}
    else if(k==='coding'&&block.body)addWidget(block,withQuery('https://github-readme-stats.vercel.app/api/wakatime',{username:block.body.trim().slice(0,80),theme:color}),'WakaTime coding activity','https://wakatime.com/');
    else if(k==='music'&&url(block.url))addWidget(block,url(block.url),'Listening status');
    else if(k==='meme')addWidget(block,withQuery('https://quotes-github-readme.vercel.app/api',{type:'horizontal',theme:p.dark?'dark':'light'}),'Random developer quote');
    else if(k==='top-repos'){if(mode==='live'){live=true;add(block,image(LOCAL_BASE+'forge-top-repos.svg','Public owned repositories ranked by stars',width(block))+'\n\n'+link('Browse public repositories',target+'?tab=repositories'));}else {warnings.push('Top-repository artwork requires Live kit.');add(block,link('Browse public repositories',target+'?tab=repositories'));}}
   }
  }
 }
 if(!identity&&v.displayName!=='GitHub profile')content.unshift('# '+m(v.displayName)+(v.role?'\n\n**'+m(v.role)+'**':''));
 if(kit&&(doc.customBg||doc.customInk)){const lum=(h:string)=>{const xs=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return xs[0]*.2126+xs[1]*.7152+xs[2]*.0722;};const l=[lum(p.bg),lum(p.ink)].sort((a,b)=>b-a);if((l[0]+.05)/(l[1]+.05)<4.5)warnings.push('Custom cover colors have low text contrast. Choose a more contrasting background or ink color.');}
 if(external.length)warnings.push('Optional external images share requests with their providers; uptime and cached data are not guaranteed.');
 if(kit&&assets.length)warnings.push('Upload README.md and assets/readme together. Do not paste just the Markdown.');
 if(mode==='live')for(const f of automationFiles(v.githubUsername,live,snake,game))if(f.name.endsWith('.svg')&&!assets.some(a=>a.filename===f.name.split('/').pop()))assets.push({filename:f.name.split('/').pop()!,title:'Generated workflow artwork',svg:f.data});
 return {markdown:content.filter(x=>x.trim()).join('\n\n').trim()+'\n',assets,warnings:[...new Set(warnings)],external:[...new Set(external)],live,game,snake};
}
export function forgeZip(profile:Profile,doc:ForgeDocument,mode:ForgeMode):Uint8Array<ArrayBuffer>{
 const result=renderForge(profile,doc,mode);
 const files:ZipFile[]=[{name:'README.md',data:result.markdown},{name:'readmeforge.design.json',data:JSON.stringify({profile,document:{...doc,mode}},null,2)},...(mode==='copy'?[]:result.assets.map(a=>({name:'assets/readme/'+a.filename,data:a.svg}))),{name:'INSTALL.txt',data:'READMEForge 3.0\nExtract the ZIP into your chosen GitHub repository. Commit README.md and all included assets/readme files together. Keep the editable JSON private if it contains contact details; you do not need to commit it. '+(mode==='live'?'If included, commit .github/workflows and scripts, enable Actions and grant repository workflow write permissions. The snake requires the profile repository and may take its first workflow run. Game links assume a username/username profile repository with Issues enabled. Run the workflows manually first. They publish only generated assets.':'No workflow is needed.')+'\nGitHub controls the page background. Optional third-party widgets can be unavailable or cached. No tokens are required in the editor.\n'}];
 if(mode==='live')for(const f of automationFiles(normalizeUsername(profile.username),result.live,result.snake,result.game))if(!files.some(x=>x.name===f.name))files.push(f);
 return createZip(files);
}

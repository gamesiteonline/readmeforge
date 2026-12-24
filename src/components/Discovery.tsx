import {useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import { LayoutGrid, Search, ChevronRight, ChevronLeft, PenTool, Layers, Code, Monitor, Gamepad2, Briefcase, BookOpen, Sparkles, Heart, GitBranch, ExternalLink, X, Moon, Sun, Check, Compass, Package, Grid3x3, PanelTop, ArrowRight } from 'lucide-react';
import { BLUEPRINTS,PALETTES,COMPOSITIONS,PRESETS,type Composition } from '../lib/forgePresets';
import { hostedCover } from '../lib/forgeArt';
import { initialDocument,renderForge,type ForgeDocument } from '../lib/forgeStudio';
import { applyPreviewDocument } from '../lib/preview';
import { blankProfile } from '../lib/workspace';
import type { Profile } from '../lib/types';

type Preset=typeof PRESETS[number];
type View='today'|'profiles'|'projects'|'all'|'saved'|'search';
const SAVE_KEY='readmeforge.discovery.favorites';
const SHELL='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"></head><body><main id="readme-root"></main></body></html>';
const SAMPLE:Profile={...blankProfile(),name:'Alex Morgan',title:'ALEX MORGAN',role:'Software engineer & creative maker',bio:'Building thoughtful digital tools, open-source projects and welcoming spaces for people who love technology.',username:'',skills:['TypeScript','React','Python','Figma','Node.js','PostgreSQL'],projects:[{id:'a',name:'Orbit UI',description:'A design system for thoughtful web applications.',link:'',progress:90},{id:'b',name:'Field Notes',description:'An organized notebook for curious minds.',link:'',progress:75},{id:'c',name:'Signal Lab',description:'Experiments with creative code and data.',link:'',progress:60}],now:'Shipping small ideas that make a difference',next:'Exploring creative coding and accessible design',openTo:'Open source collaboration',closing:'Make something worth sharing.'};
const CATEGORY_ICONS:Record<string,ReactNode>={Creative:<PenTool/>,Technical:<Code/>,Professional:<Briefcase/>,Playful:<Gamepad2/>,Repository:<BookOpen/>};
const COLORS:Record<string,{bg:string;fg:string;spot:string}>={brutal:{bg:'#ffcf38',fg:'#19180e',spot:'#fa9b29'},editorial:{bg:'#e5d5c1',fg:'#35251a',spot:'#a88065'},arcade:{bg:'#244641',fg:'#f6fff2',spot:'#386f58'},'terminal-os':{bg:'#202c34',fg:'#f0f8f4',spot:'#435d55'},portfolio:{bg:'#8aabfa',fg:'#14213e',spot:'#b8c9ff'},product:{bg:'#2b487d',fg:'#fff',spot:'#638cdf'},dashboard:{bg:'#247f88',fg:'#fff',spot:'#85d3c8'},orbital:{bg:'#352d69',fg:'#fff',spot:'#756aca'},comic:{bg:'#f7a4b4',fg:'#2a1320',spot:'#f8d0aa'}};
const FALLBACK={bg:'#dce2f1',fg:'#14213b',spot:'#a6b7e0'};
function pick(id:string,palette='ink',composition:Composition='signature'):Preset {
 return PRESETS.find(p=>p.blueprint===id&&p.palette===palette&&p.composition===composition)??PRESETS[0];
}
function blueprintFor(p:Preset){return BLUEPRINTS.find(b=>b.id===p.blueprint)??BLUEPRINTS[0]}
function paletteFor(p:Preset){return PALETTES.find(b=>b.id===p.palette)??PALETTES[0]}
function demoDoc(p:Preset):ForgeDocument {
 const d=initialDocument(p.blueprint,p.composition,p.palette);
 // Representative sample content, never loaded into or mixed with the user's project.
 d.blocks=d.blocks.map(b=>({...b,body:b.kind==='architecture'?'Web interface\nAPI layer\nData storage':b.kind==='code'?'const idea = "make it useful";\nconsole.log(idea);':b.kind==='install'?'npm install\nnpm run dev':b.kind==='features'?'Accessible design\nFast local editing\nPortable assets':b.kind==='release'?'Sample release · v1.0':b.kind==='usage'?'Choose a template, customize your content, then export.':b.kind==='details'?'The sample documentation is written in GitHub-friendly Markdown.':b.kind==='license'?'Choose the license appropriate for your project.':b.body}));
 return d;
}
function getFavorites():string[]{try{const v=JSON.parse(localStorage.getItem(SAVE_KEY)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'&&PRESETS.some(p=>p.id===x)):[]}catch{return []}}
function CoverIcon({preset}:{preset:Preset}){
 const b=blueprintFor(preset),p=paletteFor(preset);
 return <span className="rf-store-icon" style={{background:p.bg,color:p.ink}} aria-hidden="true"><img src={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(hostedCover(b,p).svg)} alt=""/><span>{CATEGORY_ICONS[b.category]??<Layers/>}</span></span>
}
function DocumentPreview({preset,dark=false,mini=false}:{preset:Preset;dark?:boolean;mini?:boolean}){
 const ref=useRef<HTMLIFrameElement>(null),wrap=useRef<HTMLDivElement>(null);
 const [ready,setReady]=useState(false),[scale,setScale]=useState(.5);
 const output=useMemo(()=>renderForge(SAMPLE,demoDoc(preset),'kit'),[preset]);
 useEffect(()=>{if(!ready||!ref.current?.contentDocument)return;applyPreviewDocument(ref.current.contentDocument,'discovery',output.markdown,output.assets,dark)},[ready,output,dark]);
 useEffect(()=>{if(!mini||!wrap.current)return;const el=wrap.current;const update=()=>setScale(Math.max(.18,Math.min(.95,el.clientWidth/840)));update();const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect()},[mini]);
 return <div className={'rf-document-wrap '+(mini?'rf-document-mini':'rf-document-full')} ref={wrap}>
 <iframe ref={ref} title={mini?'Example layout thumbnail':blueprintFor(preset).name+' complete sample README'} tabIndex={mini?-1:0} aria-hidden={mini||undefined} sandbox="allow-same-origin" referrerPolicy="no-referrer" srcDoc={SHELL} loading={mini?'lazy':'eager'} onLoad={()=>setReady(true)} style={mini?{width:840,height:1500,transform:'scale('+scale+')',transformOrigin:'top left'}:undefined}/>
 </div>
}
const storeCards=[pick('brutal','sun'),pick('portfolio','violet','work'),pick('editorial','paper'),pick('terminal-os','ink'),pick('arcade','forest'),pick('dashboard','ocean','data')];
const developerCards=[pick('blueprint','ocean'),pick('terminal-os','ink'),pick('dashboard','ink','data'),pick('orbital','violet'),pick('lab','paper'),pick('cyberpunk','copper')];
const repositoryCards=BLUEPRINTS.filter(b=>b.category==='Repository').map(b=>pick(b.id,b.id==='app'?'sky':'paper','signature'));
const playfulCards=['arcade','pixel','anime','comic'].map((id,i)=>pick(id,['forest','violet','rose','sun'][i]));
const professionalCards=['portfolio','resume','passport','royal','minimal'].map((id,i)=>pick(id,['sky','paper','ocean','copper','mono'][i]));

export function Discovery({onStudio,onUse,onLegacy,selected}:{onStudio:(tab?:'layouts'|'widgets'|'profile'|'art'|'blocks')=>void;onUse:(p:Preset)=>void;onLegacy:()=>void;selected:Preset}){
 const [view,setView]=useState<View>('today'),[query,setQuery]=useState(''),[category,setCategory]=useState('All'),[composition,setComposition]=useState('All'),[palette,setPalette]=useState('All'),[limit,setLimit]=useState(24),[favorites,setFavorites]=useState(getFavorites),[detail,setDetail]=useState<Preset|null>(null),[dark,setDark]=useState(false),[detailPalette,setDetailPalette]=useState('ink'),[detailComposition,setDetailComposition]=useState<Composition>('signature');
 const dialog=useRef<HTMLDialogElement>(null),searchRef=useRef<HTMLInputElement>(null),lastOpen=useRef<HTMLElement|null>(null);
 const categories=Array.from(new Set(BLUEPRINTS.map(b=>b.category)));
 const nav=(v:View,c='All')=>{setView(v);setCategory(c);setQuery('');setComposition('All');setPalette('All');setLimit(24);window.scrollTo({top:0,behavior:'instant'});if(v==='search')requestAnimationFrame(()=>searchRef.current?.focus())};
 const search=(s:string)=>{setQuery(s);setView('search');setCategory('All');setComposition('All');setPalette('All');setLimit(24)};
 const filtered=useMemo(()=>PRESETS.filter(p=>{
  const b=blueprintFor(p);
  const matches=(!query.trim()||[p.name,b.description,b.category].some(x=>x.toLowerCase().includes(query.toLowerCase().trim())));
  return matches&&(category==='All'||p.category===category)&&(view!=='profiles'||p.category!=='Repository')&&(view!=='projects'||p.category==='Repository')&&(view!=='saved'||favorites.includes(p.id))&&(composition==='All'||p.composition===composition)&&(palette==='All'||p.palette===palette);
 }),[query,category,view,favorites,composition,palette]);
 const toggle=(id:string)=>{const next=favorites.includes(id)?favorites.filter(x=>x!==id):[id,...favorites];setFavorites(next);try{localStorage.setItem(SAVE_KEY,JSON.stringify(next))}catch{}};
 const open=(p:Preset)=>{lastOpen.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setDetail(p);setDetailPalette(p.palette);setDetailComposition(p.composition);setDark(false)};
 useEffect(()=>{if(detail&&!dialog.current?.open)dialog.current?.showModal();else if(!detail&&dialog.current?.open)dialog.current.close()},[detail]);
 const close=()=>{setDetail(null);requestAnimationFrame(()=>lastOpen.current?.focus())};
 const activeDetail=detail?pick(detail.blueprint,detailPalette,detailComposition):null;
 const usePreset=(p:Preset)=>{setDetail(null);onUse(p)};
 const navItem=(v:View,label:string,icon:ReactNode)=> <button type="button" className={'rf-nav-item '+(view===v&&category==='All'?'active':'')} aria-current={view===v&&category==='All'?'page':undefined} onClick={()=>nav(v)}>{icon}<span>{label}</span></button>;
 const row=(p:Preset)=>{const b=blueprintFor(p);return <article className="rf-list-row" key={p.id}><button className="rf-row-main" onClick={()=>open(p)}><CoverIcon preset={p}/><span className="rf-row-label"><strong>{b.name}</strong><small>{b.description}</small></span></button><button type="button" className="rf-view-button" aria-label={'View '+b.name+' '+paletteFor(p).name+' '+p.composition} onClick={()=>open(p)}>View</button></article>};
 const shelf=(title:string,subtitle:string,items:Preset[],destination:View,c='All')=><section className="rf-shelf"><header><div><h2>{title}</h2><p>{subtitle}</p></div><button className="rf-see-all" onClick={()=>nav(destination,c)}>See All <ChevronRight size={14}/></button></header><div className="rf-scroll-shelf">{items.map(p=><article key={p.id} className="rf-feature-tile"><button className="rf-tile-preview" onClick={()=>open(p)} aria-label={'Preview '+blueprintFor(p).name}><DocumentPreview preset={p} mini dark={paletteFor(p).dark}/></button><div>{row(p)}</div></article>)}</div></section>;
 return <div className="rf-store" id="top">
 <a href="#rf-main" className="rf-skip">Skip to content</a>
 <aside className="rf-store-side">
  <button className="rf-store-brand" onClick={()=>nav('today')} aria-label="READMEForge Today"><span className="rf-brand-icon"><Code size={24}/></span><span><b>READMEForge</b><small>Design Gallery</small></span></button>
  <label className="rf-store-search"><Search size={17}/><input ref={searchRef} aria-label="Search designs" placeholder="Search" value={query} onChange={e=>search(e.target.value)} onFocus={()=>{if(view==='today'&&query)setView('search')}}/>{query&&<button type="button" aria-label="Clear search" onClick={()=>search('')}><X size={14}/></button>}</label>
  <nav aria-label="Discover"><div className="rf-nav-group">{navItem('today','Today',<Compass/>)}{navItem('profiles','Profiles',<PanelTop/>)}{navItem('projects','Projects',<Package/>)}{navItem('all','All Designs',<LayoutGrid/>)}{navItem('saved','Saved',<Heart/>)}</div><div className="rf-nav-caption">Categories</div><div className="rf-nav-group">{categories.map(c=><button key={c} className={'rf-nav-item '+(category===c?'active':'')} onClick={()=>nav('all',c)} aria-current={category===c?'page':undefined}>{CATEGORY_ICONS[c]??<Grid3x3/>}<span>{c}</span></button>)}</div><div className="rf-nav-caption">Create</div><div className="rf-nav-group"><button className="rf-nav-item" onClick={()=>onStudio()}><PenTool/><span>Design Studio</span></button><button className="rf-nav-item" onClick={()=>onStudio('widgets')}><Layers/><span>Widgets</span></button><button className="rf-nav-item" onClick={()=>onLegacy()}><BookOpen/><span>Classic 100 themes</span></button></div></nav>
  <div className="rf-side-bottom"><span>Studio 3.1 · 1,000 designs</span><a href="https://github.com/gamesiteonline/readmeforge" target="_blank" rel="noreferrer"><GitBranch size={15}/> Open source <ExternalLink size={11}/></a></div>
 </aside>
 <main className="rf-store-main" id="rf-main">
  <header className="rf-store-header"><div><span className="rf-mobile-brand"><Code size={18}/> READMEForge</span><h1>{view==='today'?'Today':view==='profiles'?'Profiles':view==='projects'?'Projects':view==='saved'?'Saved Designs':view==='search'?'Search':category==='All'?'All Designs':category}</h1></div><button className="rf-create" onClick={()=>onStudio()}><PenTool size={15}/> <span>Open Studio</span></button></header>
  {view==='today'?<>
   <div className="rf-hero-grid">{storeCards.slice(0,2).map((p,i)=>{const b=blueprintFor(p),color=COLORS[b.id]??FALLBACK;return <article key={p.id} className={'rf-editorial-card rf-editorial-'+i} style={{'--card-bg':color.bg,'--card-fg':color.fg,'--card-spot':color.spot} as CSSProperties}>
    <button type="button" className="rf-hero-visual" aria-label={'View '+b.name+' sample'} onClick={()=>open(p)}><div className="rf-hero-orbit" aria-hidden="true"/><div className="rf-float-window"><div className="rf-window-title"><span><i/><i/><i/></span><small>README.md</small><Code size={13}/></div><DocumentPreview preset={p} mini dark={i===1}/></div></button>
    <button className="rf-editorial-copy" onClick={()=>open(p)}><small>{i===0?'DESIGN SPOTLIGHT':'SELECTED FOR MAKERS'}</small><h2>{i===0?'Make a bold first impression.':'Your work, beautifully presented.'}</h2><p>{i===0?'A graphic, high-contrast approach to your developer story.':'Build a portfolio that puts your projects in the spotlight.'}</p></button>
    <div className="rf-editorial-footer"><button className="rf-footer-info" onClick={()=>open(p)}><CoverIcon preset={p}/><span><b>{b.name}</b><small>Customizable README design</small></span></button><button className="rf-editorial-view" onClick={()=>open(p)}>View</button></div>
   </article>})}</div>
   <section className="rf-resume-card"><div className="rf-resume-icon"><PenTool size={26}/></div><div><b>Pick up where you left off</b><p>{blueprintFor(selected).name} · Your current design</p></div><button className="rf-view-button" onClick={()=>onStudio()}>Continue</button></section>
   <section className="rf-shelf"><header><div><h2>Designs to explore</h2><p>Start with a hand-crafted composition.</p></div><button className="rf-see-all" onClick={()=>nav('all')}>See All <ChevronRight size={14}/></button></header><div className="rf-list-grid"><article className="rf-list-card"><small>CHOSEN FOR YOU</small><h3>Creative essentials</h3>{storeCards.slice(0,3).map(row)}</article><article className="rf-list-card"><small>BUILD SOMETHING GREAT</small><h3>Developer essentials</h3>{developerCards.slice(0,3).map(row)}</article></div></section>
   {shelf('Make your profile memorable','Distinct layouts for your personal identity.',professionalCards,'profiles')}
   {shelf('For builders and projects','Document your apps, libraries and experiments.',repositoryCards,'projects')}
   {shelf('Playful and expressive','Pixel art, games, stories and more.',playfulCards,'all','Playful')}
   <section className="rf-tools-feature"><div className="rf-resume-icon"><Sparkles size={30}/></div><div><small>CREATE WITH READMEFORGE</small><h2>Make it entirely your own.</h2><p>Personalized SVG art, modular blocks, live GitHub widgets and Markdown export, in one workspace.</p><button className="rf-create" onClick={()=>onStudio('art')}>Explore Art Lab <ArrowRight size={15}/></button></div></section>
  </>:<>
   <p className="rf-browse-description">{view==='saved'?'Keep your favorite layouts together.':view==='search'?'Search by name, style, or layout description.':'Explore original layouts and choose your own arrangement and palette.'}</p>
   <div className="rf-browse-filters"><label>Search <input value={query} onChange={e=>{setQuery(e.target.value);setLimit(24)}} placeholder="Find a design" aria-label="Filter designs"/></label>{view==='all'||view==='search'?<label>Category<select value={category} onChange={e=>{setCategory(e.target.value);setLimit(24)}}><option>All</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>:null}<label>Arrangement<select value={composition} onChange={e=>{setComposition(e.target.value);setLimit(24)}}><option>All</option>{COMPOSITIONS.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Palette<select value={palette} onChange={e=>{setPalette(e.target.value);setLimit(24)}}><option>All</option>{PALETTES.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>
   <div className="rf-results-count" role="status">{filtered.length} {filtered.length===1?'design':'designs'} {view==='saved'?'saved':'available'}</div>
   {filtered.length?<div className="rf-results-grid">{filtered.slice(0,limit).map(p=><article className="rf-result" key={p.id}><button type="button" onClick={()=>open(p)} className="rf-result-art" style={{background:paletteFor(p).bg}}><img loading="lazy" src={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(hostedCover(blueprintFor(p),paletteFor(p)).svg)} alt={blueprintFor(p).name+' artwork'}/><div className="rf-result-tags"><span>{COMPOSITIONS.find(c=>c.id===p.composition)?.name}</span><span>{paletteFor(p).name}</span></div></button><div className="rf-result-info"><div><h3>{blueprintFor(p).name}</h3><small>{blueprintFor(p).category}</small></div><button className="rf-save-icon" onClick={()=>toggle(p.id)} aria-label={favorites.includes(p.id)?'Remove '+p.name+' from saved':'Save '+p.name} aria-pressed={favorites.includes(p.id)}><Heart size={17} fill={favorites.includes(p.id)?'currentColor':'none'}/></button><button className="rf-view-button" onClick={()=>open(p)}>View</button></div></article>)}</div>:<div className="rf-empty"><Search size={38}/><h2>{view==='saved'?'No saved designs yet':'No designs found'}</h2><p>{view==='saved'?'Tap the heart on any design to save it here.':'Try a different search or remove a filter.'}</p><button className="rf-view-button" onClick={()=>nav('all')}>Browse designs</button></div>}
   {limit<filtered.length&&<button className="rf-more" onClick={()=>setLimit(l=>l+24)}>Show more designs <ChevronRight size={15}/></button>}
  </>}
  <footer className="rf-store-footer"><div><b>READMEForge</b><p>Designed by Fahad Mohammed · GameSite Online</p></div><a href="https://github.com/gamesiteonline/readmeforge" target="_blank" rel="noreferrer">GitHub Repository <ExternalLink size={13}/></a></footer>
 </main>
 <nav className="rf-mobile-nav" aria-label="Mobile navigation">{navItem('today','Today',<Compass/>)}{navItem('all','Designs',<LayoutGrid/>)}<button className="rf-nav-item" onClick={()=>onStudio()}><PenTool/><span>Studio</span></button>{navItem('saved','Saved',<Heart/>)}{navItem('search','Search',<Search/>)}</nav>
 <dialog className="rf-detail-dialog" ref={dialog} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current)close()}} aria-labelledby="rf-detail-title">
 {activeDetail&&<div className="rf-detail-inner"><header className="rf-detail-header"><button type="button" className="rf-detail-back" onClick={close}><ChevronLeft size={17}/> Back</button><button type="button" className="rf-close" onClick={close} aria-label="Close design preview"><X size={20}/></button></header>
 <div className="rf-detail-identity"><CoverIcon preset={activeDetail}/><div><p>{blueprintFor(activeDetail).category.toUpperCase()} DESIGN</p><h2 id="rf-detail-title">{blueprintFor(activeDetail).name}</h2><span>{blueprintFor(activeDetail).description}</span></div><div className="rf-detail-actions"><button className="rf-create" onClick={()=>usePreset(activeDetail)}><PenTool size={16}/> Use design</button><button className="rf-save-icon" onClick={()=>toggle(activeDetail.id)} aria-label={favorites.includes(activeDetail.id)?'Remove from saved':'Save design'} aria-pressed={favorites.includes(activeDetail.id)}><Heart size={21} fill={favorites.includes(activeDetail.id)?'currentColor':'none'}/></button></div></div>
 <div className="rf-detail-options"><label>Arrangement<select value={detailComposition} onChange={e=>setDetailComposition(e.target.value as Composition)}>{COMPOSITIONS.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Palette<select value={detailPalette} onChange={e=>setDetailPalette(e.target.value)}>{PALETTES.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><div className="rf-detail-appearance"><button aria-label="Light README appearance" aria-pressed={!dark} onClick={()=>setDark(false)}><Sun size={17}/></button><button aria-label="Dark README appearance" aria-pressed={dark} onClick={()=>setDark(true)}><Moon size={17}/></button></div></div>
 <div className="rf-detail-note"><Monitor size={16}/> Full README preview using example content. Your existing profile stays intact when you choose a layout.</div><DocumentPreview key={activeDetail.id} preset={activeDetail} dark={dark}/>
 <div className="rf-detail-footer"><Check size={16}/> GitHub-safe native Markdown and SVG artwork · Sample data only</div></div>}
 </dialog>
 </div>
}

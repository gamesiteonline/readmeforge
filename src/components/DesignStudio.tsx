import {useEffect,useMemo,useRef,useState,type ChangeEvent,type DragEvent,type ReactNode} from 'react';
import { ArrowUp, ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Copy, Download, Layers, Plus, Redo2, Undo2, Search, Trash2, Save, GripVertical, Smartphone, Monitor, Sun, Moon, Code, RefreshCw, GitBranch, Settings, Palette as PaletteIcon, LayoutGrid, PanelLeft, Check, Eye } from 'lucide-react';
import { Discovery, AppearanceControl, MaterialControl, type AppAppearance, type Material } from './Discovery';
import { Brand } from './Brand';
import { Editor } from './Editor';
import type {Profile} from '../lib/types';
import { BLUEPRINTS, PALETTES, COMPOSITIONS, PRESETS, BLOCK_LABELS, BLOCK_GROUPS, EXTERNAL_KINDS, makeBlock, presetBlocks, SHAPES, type Block, type BlockKind, type Composition } from '../lib/forgePresets';
import { DOC_KEY,DRAFTS_KEY,initialDocument,validateDocument,parseDesign,renderForge,forgeZip,moveBlock,STYLES,WIDTHS,type ForgeDocument,type ForgeMode } from '../lib/forgeStudio';
import { hostedCover } from '../lib/forgeArt';
import { TECH_CATALOG,TECH_CATEGORIES } from '../lib/forgeTech';
import { applyPreviewDocument } from '../lib/preview';
import { normalizeUsername } from '../lib/format';
import { createFahadProfile } from '../data/fahad';
import { blankProfile } from '../lib/workspace';
const SHELL='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"></head><body><main id="readme-root"></main></body></html>';
type Tab='layouts'|'blocks'|'profile'|'art'|'widgets';
type History={profile:Profile;document:ForgeDocument};
type Repo={name:string;description:string|null;html_url:string;stargazers_count:number;fork:boolean;language:string|null};
const safeId=()=>globalThis.crypto?.randomUUID?.()??('b-'+Date.now()+'-'+Math.random().toString(36).slice(2));
const photo=(s:string)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
function Field({label,children}:{label:string;children:ReactNode}){return <label className="f3-field"><span>{label}</span>{children}</label>}
function Button({children,onClick,title,disabled=false,kind=''}:{children:ReactNode;onClick:()=>void;title?:string;disabled?:boolean;kind?:string}){return <button type="button" className={'f3-button '+kind} title={title} aria-label={title} disabled={disabled} onClick={onClick}>{children}</button>}
function dl(data:BlobPart,name:string,type:string){const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
function savedDesigns():{name:string;data:History}[]{try{const raw=JSON.parse(localStorage.getItem(DRAFTS_KEY)||'[]');return Array.isArray(raw)?raw.slice(0,15).map((x:{name:string;data:unknown})=>({name:String(x.name).slice(0,80),data:parseDesign(JSON.stringify(x.data))})):[]}catch{return []}}
function restoreDoc():ForgeDocument{try{const raw=localStorage.getItem(DOC_KEY);if(raw)return validateDocument(JSON.parse(raw).document)}catch{}return initialDocument()}
function blockHint(kind:BlockKind):string{
 if(['gallery','blog','donate','contact'].includes(kind))return 'One Label | https://example.com per line.';
 if(kind==='architecture')return 'One component per line, in connection order.';
 if(kind==='roadmap')return 'One milestone per line. Prefix [x] for completed.';
 if(kind==='coding')return 'Your public WakaTime username.';
 if(kind==='music')return 'Add an HTTPS listening-status image URL below.';
 if(kind==='typing')return 'One greeting per line. Defaults to profile role.';
 if(kind==='portrait')return 'Optional image caption / alt text.';
 if(kind==='video')return 'One title, then an optional thumbnail HTTPS URL on a second line. Destination below.';
 return 'Optional override or content. Empty sections stay hidden.';
}
const widgetDesc:Partial<Record<BlockKind,string>>={stats:'Public account metrics; local refresh in Live mode.',streak:'GitHub contribution streak graphic.',languages:'Language breakdown from a public service.',trophy:'Live kit: milestone awards calculated from public data (not official GitHub badges).',counter:'Approximate image request counter, not unique visitors.',typing:'Animated greeting text.',graph:'Live kit: recent public GitHub events by day; not private contribution totals.',coding:'Requires a public WakaTime profile.',music:'Requires your own listening-status image URL.',meme:'Random developer quote from a third-party endpoint.', 'top-repos':'Live kit: public owned repositories ranked by stars.',badges:'Local SVG text badges in ZIP; Shields in Copy mode.',icons:'Recognized icon slugs plus plain text fallback.',snake:'Live kit: scheduled contribution animation.',game:'Live kit: issue-triggered tic-tac-toe against a simple bot.',blog:'Your own article URLs.',donate:'Your own support links.',activity:'Reliable native link to public profile activity.'};
export function DesignStudio({profile,onProfileChange,onLegacy,notify}:{profile:Profile;onProfileChange:(p:Profile)=>void;onLegacy:()=>void;notify:(message:string,error?:boolean)=>void}){
 const [appearance,setAppearance]=useState<AppAppearance>(()=>{try{const a=localStorage.getItem('readmeforge.appearance');return a==='light'||a==='dark'?a:'system'}catch{return 'system'}});
 const [material,setMaterial]=useState<Material>(()=>{try{const v=localStorage.getItem('readmeforge.material');return v==='clear'||v==='solid'?v:'regular'}catch{return 'regular'}});
 useEffect(()=>{try{localStorage.setItem('readmeforge.material',material)}catch{}},[material]);
 const [systemDark,setSystemDark]=useState(()=>window.matchMedia('(prefers-color-scheme: dark)').matches);
 useEffect(()=>{const media=window.matchMedia('(prefers-color-scheme: dark)');const change=()=>setSystemDark(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[]);
 useEffect(()=>{try{localStorage.setItem('readmeforge.appearance',appearance)}catch{}},[appearance]);
 const appDark=appearance==='dark'||(appearance==='system'&&systemDark);
 const [doc,setDoc]=useState(restoreDoc);
 const [screen,setScreen]=useState<'discover'|'studio'>('discover');
 const [history,setHistory]=useState<History[]>([]),[redo,setRedo]=useState<History[]>([]);
 const [tab,setTab]=useState<Tab>('layouts'),[mobile,setMobile]=useState<'tools'|'canvas'>('tools');
 const [search,setSearch]=useState(''),[category,setCategory]=useState('All'),[page,setPage]=useState(0),[paletteFilter,setPaletteFilter]=useState('All'),[compositionFilter,setCompositionFilter]=useState('All');
 const [selected,setSelected]=useState(doc.blocks[0]?.id||''),[widgetSearch,setWidgetSearch]=useState(''),[skillSearch,setSkillSearch]=useState(''),[skillCategory,setSkillCategory]=useState('All');
 const [dark,setDark]=useState(true),[narrow,setNarrow]=useState(false),[viewMode,setViewMode]=useState<'preview'|'markdown'>('preview'),[ready,setReady]=useState(false),[draftName,setDraftName]=useState(''),[drafts,setDrafts]=useState(savedDesigns),[savedNotice,setSavedNotice]=useState(false);
 const [importName,setImportName]=useState(''),[repos,setRepos]=useState<Repo[]>([]),[importStatus,setImportStatus]=useState(''),[importBusy,setImportBusy]=useState(false);
 const frame=useRef<HTMLIFrameElement>(null),fileInput=useRef<HTMLInputElement>(null),drag=useRef<number|null>(null);
 const blueprint=BLUEPRINTS.find(b=>b.id===doc.blueprint)??BLUEPRINTS[0],palette=PALETTES.find(p=>p.id===doc.palette)??PALETTES[0];
 const result=useMemo(()=>renderForge(profile,doc),[profile,doc]);
 const currentBlock=doc.blocks.find(x=>x.id===selected);
 const currentIndex=doc.blocks.findIndex(x=>x.id===selected);
 const filtered=useMemo(()=>PRESETS.filter(p=>(category==='All'||p.category===category)&&(compositionFilter==='All'||p.composition===compositionFilter)&&(paletteFilter==='All'||p.palette===paletteFilter)&&p.name.toLowerCase().includes(search.toLowerCase())),[category,compositionFilter,paletteFilter,search]);
 const skills=useMemo(()=>TECH_CATALOG.filter(s=>(skillCategory==='All'||s.category===skillCategory)&&s.label.toLowerCase().includes(skillSearch.toLowerCase())).slice(0,80),[skillSearch,skillCategory]);
 const patch=(next:Partial<ForgeDocument>,p=profile)=>{
  setHistory(h=>[...h.slice(-49),{profile,document:doc}]);setRedo([]);setDoc({...doc,...next});if(p!==profile)onProfileChange(p);
 };
 const changeProfile=(p:Partial<Profile>)=>patch({}, {...profile,...p});
 const undo=()=>{if(!history.length)return;const prev=history[history.length-1];setRedo(r=>[{profile,document:doc},...r]);setHistory(h=>h.slice(0,-1));setDoc(prev.document);onProfileChange(prev.profile)};
 const redoAction=()=>{if(!redo.length)return;const next=redo[0];setHistory(h=>[...h,{profile,document:doc}]);setRedo(r=>r.slice(1));setDoc(next.document);onProfileChange(next.profile)};
 useEffect(()=>{try{localStorage.setItem(DOC_KEY,JSON.stringify({document:doc,profile}));setSavedNotice(true)}catch{setSavedNotice(false)}},[doc,profile]);
 useEffect(()=>{if(!ready||viewMode!=='preview')return;const t=setTimeout(()=>{const d=frame.current?.contentDocument;if(d)applyPreviewDocument(d,'forge3',result.markdown,result.assets,dark)},80);return()=>clearTimeout(t)},[ready,viewMode,result,dark,screen]);
 useEffect(()=>{setPage(0)},[search,category,paletteFilter,compositionFilter]);
 useEffect(()=>{if(!doc.blocks.some(x=>x.id===selected))setSelected(doc.blocks[0]?.id||'')},[doc.blocks,selected]);
 const choose=(b:string,c:Composition,p:string)=>{
  const next=initialDocument(b,c,p); // Layout changes are explicit and undoable, preserve data and custom widgets.
  const extras=doc.blocks.filter(x=>!next.blocks.some(n=>n.kind===x.kind)&&(!presetBlocks(blueprint,doc.composition).some(n=>n.kind===x.kind)||x.body||x.url));
  const used=new Set<string>();
  next.blocks=next.blocks.map(n=>{const old=doc.blocks.find(x=>x.kind===n.kind&&!used.has(x.id));if(old){used.add(old.id);return {...n,body:old.body,url:old.url};}return n;});
  next.blocks.push(...extras.slice(0,60-next.blocks.length).map(x=>({...x,id:safeId()})));
  patch({...next,mode:doc.mode,socials:doc.socials,header:doc.header,subtitle:doc.subtitle,animate:doc.animate,height:doc.height,align:doc.align,font:doc.font,size:doc.size,customBg:doc.customBg,customInk:doc.customInk,customAccent:doc.customAccent,customAccent2:doc.customAccent2,gradient:doc.gradient,motion:doc.motion});setSelected(next.blocks[0]?.id||'');notify('Layout changed. Your profile content is preserved.');
 };
 const addBlock=(kind:BlockKind)=>{
  if(doc.blocks.length>=60){notify('Maximum 60 blocks per design.',true);return;}
  const item=makeBlock(kind,safeId(),blueprint);
  const mode=['snake','game','trophy','graph','top-repos'].includes(kind)?'live':doc.mode;
  patch({blocks:[...doc.blocks,item],mode});setSelected(item.id);setTab('blocks');
  if(EXTERNAL_KINDS.includes(kind)&&!['trophy','graph','top-repos'].includes(kind))notify('Optional external widget added. Availability depends on its provider.');
 };
 const updateBlock=(updates:Partial<Block>)=>{if(currentBlock)patch({blocks:doc.blocks.map(x=>x.id===selected?{...x,...updates}:x)});};
 const reorder=(from:number,to:number)=>{const blocks=moveBlock(doc.blocks,from,to);if(blocks!==doc.blocks)patch({blocks})};
 const drop=(ev:DragEvent<HTMLButtonElement>,to:number)=>{ev.preventDefault();if(drag.current!==null)reorder(drag.current,to);drag.current=null};
 const remove=()=>{if(currentBlock)patch({blocks:doc.blocks.filter(x=>x.id!==selected)})};
 const setArt=(p:Partial<ForgeDocument>)=>patch({...p,mode:doc.mode==='copy'?'kit':doc.mode});
 async function copy(){try{await navigator.clipboard.writeText(result.markdown);notify('Markdown copied.');}catch{setViewMode('markdown');notify('Clipboard unavailable. Select the source text and copy it.',true)}}
 const download=()=>{if(doc.mode==='copy')dl(result.markdown,'README.md','text/markdown;charset=utf-8');else dl(forgeZip(profile,doc,doc.mode),'readmeforge-'+doc.blueprint+'-'+doc.mode+'.zip','application/zip');notify(doc.mode==='copy'?'README downloaded.':'Complete kit downloaded. Commit README and assets together.');};
 const save=()=>{const name=(draftName.trim()||blueprint.name+' '+palette.name).slice(0,80),next=[{name,data:{profile,document:doc}},...drafts.filter(x=>x.name!==name)].slice(0,15);try{localStorage.setItem(DRAFTS_KEY,JSON.stringify(next));setDrafts(next);notify('Named draft saved on this device.')}catch{notify('Local storage unavailable.',true)}};
 const restore=(data:History)=>{patch(data.document,data.profile);notify('Design restored.')};
 const importFile=async(e:ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>512000)throw Error('too large');const next=parseDesign(await f.text());restore(next);}catch{notify('Invalid or oversized design JSON.',true)}e.target.value=''};
 async function fetchProfile(){
  const u=normalizeUsername(importName||profile.username);if(!u){setImportStatus('Enter a valid GitHub username.');return;}
  setImportBusy(true);setImportStatus('Fetching public profile…');setRepos([]);
  try{
   const opts={headers:{Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(15000)};
   const resp=await fetch('https://api.github.com/users/'+u,opts);if(!resp.ok)throw Error('GitHub returned '+resp.status);
   const data=await resp.json(),r=await fetch('https://api.github.com/users/'+u+'/repos?sort=updated&per_page=100&type=owner',opts);
   const list=r.ok?await r.json():[];
   changeProfile({username:u,name:data.name||u,bio:data.bio||'',githubUrl:data.html_url||'https://github.com/'+u,website:data.blog||profile.website});
   setRepos(Array.isArray(list)?list.filter((x:Repo)=>!x.fork):[]);setImportStatus('Imported public profile; choose repositories below. No private data or token used.');
  }catch(e){setImportStatus(e instanceof Error?e.message:'Unable to retrieve the profile');}finally{setImportBusy(false)}
 }
 const addRepo=(r:Repo)=>{if(profile.projects.some(x=>x.link===r.html_url))return;changeProfile({projects:[...profile.projects,{id:safeId(),name:r.name,description:r.description||'',link:r.html_url}],skills:r.language&&!profile.skills.includes(r.language)?[...profile.skills,r.language]:profile.skills});notify('Repository added.')};
 const selection=`${doc.blueprint}:${doc.composition}:${doc.palette}`;
 const tabs:{id:Tab;label:string;icon:ReactNode}[]=[{id:'layouts',label:'Layouts',icon:<LayoutGrid/>},{id:'blocks',label:'Blocks',icon:<Layers/>},{id:'profile',label:'Profile',icon:<GitBranch/>},{id:'art',label:'Art lab',icon:<PaletteIcon/>},{id:'widgets',label:'Widgets',icon:<Plus/>}];
 const openStudio=(next:Tab='layouts')=>{setTab(next);setScreen('studio');setMobile('tools');window.scrollTo(0,0)};
 if(screen==='discover')return <Discovery material={material} setMaterial={setMaterial} appearance={appearance} setAppearance={setAppearance} appDark={appDark} selected={PRESETS.find(p=>p.id===selection)??PRESETS[0]} onStudio={openStudio} onLegacy={onLegacy} onUse={p=>{choose(p.blueprint,p.composition,p.palette);openStudio('layouts');setMobile('canvas')}}/>;
 return <div className="f3 f3-store-studio" data-material={material} data-appearance={appDark?'dark':'light'} id="top">
 <header className="f3-top"><Button onClick={()=>{setScreen('discover');window.scrollTo(0,0)}} title="Back to Gallery"><ChevronLeft size={17}/> Gallery</Button><Brand/><div className="f3-top-title"><b>Studio 3.3</b><span>THE README DESIGN ENGINE</span></div><div className="f3-top-actions"><MaterialControl value={material} onChange={setMaterial}/><AppearanceControl value={appearance} onChange={setAppearance}/><span className="f3-save-status">{savedNotice?'● Saved locally':'Local draft'}</span><Button onClick={onLegacy}>Classic 100 themes</Button><Button kind="f3-primary" onClick={download}><Download size={16}/> Export</Button></div></header>
 <div className="f3-intro"><div><span className="f3-kicker">YOUR WORKSPACE</span><h1>Design Studio</h1><p>Make your README yours. Customize the layout, artwork, content, and export.</p></div><div className="f3-mode-summary"><span>GitHub-compatible output</span><strong>{blueprint.name}</strong><small>{palette.name} · {COMPOSITIONS.find(c=>c.id===doc.composition)?.name}</small></div></div>
 <div className="f3-mobile-switch"><Button kind={mobile==='tools'?'active':''} onClick={()=>setMobile('tools')}><PanelLeft size={16}/> Design controls</Button><Button kind={mobile==='canvas'?'active':''} onClick={()=>setMobile('canvas')}><Eye size={16}/> Preview & export</Button></div>
 <div className={'f3-workspace f3-mobile-'+mobile}>
 <aside className="f3-side">
 <nav className="f3-tabs" aria-label="Design tools">{tabs.map(t=><button key={t.id} aria-pressed={tab===t.id} className={tab===t.id?'active':''} onClick={()=>setTab(t.id)}>{t.icon}<span>{t.label}</span></button>)}</nav>
 <div className="f3-side-content">
 {tab==='layouts'&&<>
 <div className="f3-section-head"><h2>Layout library</h2><small>{filtered.length} combinations</small></div><p className="f3-muted">25 layout families × 4 content arrangements × 10 palettes. The original 100 are always available in Classic.</p>
 <label className="f3-search"><Search size={15}/><input placeholder="Search layouts…" aria-label="Search layouts" value={search} onChange={e=>setSearch(e.target.value)}/></label>
 <div className="f3-filter-grid"><Field label="Category"><select value={category} onChange={e=>setCategory(e.target.value)}>{['All',...new Set(BLUEPRINTS.map(x=>x.category))].map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Arrangement"><select value={compositionFilter} onChange={e=>setCompositionFilter(e.target.value)}><option>All</option>{COMPOSITIONS.map(x=><option value={x.id} key={x.id}>{x.name}</option>)}</select></Field><Field label="Palette"><select value={paletteFilter} onChange={e=>setPaletteFilter(e.target.value)}><option>All</option>{PALETTES.map(x=><option value={x.id} key={x.id}>{x.name}</option>)}</select></Field></div>
 <div className="f3-layout-list">{filtered.slice(page*12,page*12+12).map(pr=>{const b=BLUEPRINTS.find(x=>x.id===pr.blueprint)!,p=PALETTES.find(x=>x.id===pr.palette)!;const blocks=presetBlocks(b,pr.composition);return <button key={pr.id} className={'f3-layout-card '+(pr.id===selection?'picked':'')} onClick={()=>choose(pr.blueprint,pr.composition,pr.palette)} aria-pressed={selection===pr.id}><img src={photo(hostedCover(b,p).svg)} alt={b.name+' design cover'} loading="lazy"/><div className="f3-layout-meta"><b>{b.name}</b><small>{COMPOSITIONS.find(c=>c.id===pr.composition)?.name} / {p.name}</small><div className="f3-mini-flow">{blocks.slice(0,7).map((x,i)=><span key={i} title={BLOCK_LABELS[x.kind]} className={'f3-flow-'+x.style}>{x.kind.slice(0,2)}</span>)}</div></div></button>})}</div>
 <div className="f3-pagination"><Button title="Previous results" disabled={page===0} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={15}/></Button><span>{filtered.length?page+1:0} / {Math.ceil(filtered.length/12)}</span><Button title="Next results" disabled={(page+1)*12>=filtered.length} onClick={()=>setPage(p=>p+1)}><ChevronRight size={15}/></Button></div>
 <div className="f3-section-head"><h3>Fine-tune the composition</h3></div><Field label="Arrangement"><select value={doc.composition} onChange={e=>choose(doc.blueprint,e.target.value as Composition,doc.palette)}>{COMPOSITIONS.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
 <div className="f3-palettes">{PALETTES.map(p=><button key={p.id} className={doc.palette===p.id?'picked':''} title={p.name} aria-label={p.name} aria-pressed={doc.palette===p.id} onClick={()=>patch({palette:p.id})}><i style={{background:p.bg}}/><i style={{background:p.accent}}/><i style={{background:p.accent2}}/></button>)}</div>
 </>}
 {tab==='blocks'&&<>
 <div className="f3-section-head"><h2>Document layers</h2><small>{doc.blocks.length} blocks</small></div><p className="f3-muted">Drag to reorder, or use the arrow controls. Choose any layer to edit its presentation.</p>
 <div className="f3-layer-list">{doc.blocks.map((b,i)=><button key={b.id} draggable onDragStart={()=>{drag.current=i}} onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,i)} className={'f3-layer '+(selected===b.id?'picked':'')} onClick={()=>setSelected(b.id)}><GripVertical size={15}/><span><b>{b.title||BLOCK_LABELS[b.kind]}</b><small>{BLOCK_LABELS[b.kind]} · {b.style}</small></span><span className="f3-layer-index">{String(i+1).padStart(2,'0')}</span></button>)}</div>
 {currentBlock&&<div className="f3-inspector"><div className="f3-section-head"><h3><Settings size={14}/> Block settings</h3><div className="f3-inline"><Button title="Move block up" disabled={currentIndex<=0} onClick={()=>reorder(currentIndex,currentIndex-1)}><ArrowUp size={14}/></Button><Button title="Move block down" disabled={currentIndex>=doc.blocks.length-1} onClick={()=>reorder(currentIndex,currentIndex+1)}><ArrowDown size={14}/></Button><Button title="Remove block" onClick={remove}><Trash2 size={14}/></Button></div></div>
 <Field label="Section title"><input value={currentBlock.title} onChange={e=>updateBlock({title:e.target.value})}/></Field><div className="f3-filter-grid"><Field label="Presentation"><select value={currentBlock.style} onChange={e=>updateBlock({style:e.target.value as Block['style']})}>{STYLES.map(s=><option key={s}>{s}</option>)}</select></Field><Field label="Image width"><select value={currentBlock.width} onChange={e=>updateBlock({width:e.target.value as Block['width']})}>{WIDTHS.map(s=><option key={s}>{s}</option>)}</select></Field></div>
 <small className="f3-muted">Presentation is applied where supported by the block; image sizes affect artwork, not GitHub's text layout.</small>
 <Field label="Content"><textarea rows={4} placeholder={blockHint(currentBlock.kind)} value={currentBlock.body} onChange={e=>updateBlock({body:e.target.value})}/></Field><Field label="Link or image URL"><input placeholder="https://…" value={currentBlock.url} onChange={e=>updateBlock({url:e.target.value})}/></Field>
 <Button onClick={()=>patch({blocks:[...doc.blocks,{...currentBlock,id:safeId()}].slice(0,60)})}><Plus size={14}/> Duplicate layer</Button>
 </div>}
 <h3>Add content</h3>{Object.entries(BLOCK_GROUPS).filter(([g])=>g==='Profile'||g==='Repository').map(([g,items])=><details className="f3-fold" key={g} open={g==='Profile'}><summary>{g}</summary><div className="f3-add-grid">{items.map(k=><Button key={k} onClick={()=>addBlock(k)}><Plus size={12}/>{BLOCK_LABELS[k]}</Button>)}</div></details>)}
 </>}
 {tab==='profile'&&<>
 <div className="f3-section-head"><h2>Profile & projects</h2></div>
 <div className="f3-import"><Field label="Import public GitHub username"><input placeholder="@username" value={importName} onChange={e=>setImportName(e.target.value)}/></Field><Button kind="f3-primary" disabled={importBusy} onClick={()=>void fetchProfile()}><GitBranch size={15}/>{importBusy?'Importing…':'Import public data'}</Button><small role="status">{importStatus}</small>{repos.length>0&&<div className="f3-repos">{repos.map((r)=><Button key={r.html_url} disabled={profile.projects.some(p=>p.link===r.html_url)} onClick={()=>addRepo(r)}><Plus size={12}/>{r.name} · ★ {r.stargazers_count}</Button>)}</div>}</div>
 <Editor profile={profile} onChange={changeProfile} onLoadExample={()=>changeProfile(createFahadProfile())}/>
 <Button onClick={()=>changeProfile(blankProfile())}>Start blank profile (undoable)</Button>
 <Field label="Additional social or support links"><textarea rows={4} value={doc.socials} onChange={e=>patch({socials:e.target.value})} placeholder={'YouTube | https://youtube.com/@you\nKo-fi | https://ko-fi.com/you'}/></Field>
 <div className="f3-section-head"><h3>Technology catalog</h3><small>{TECH_CATALOG.length} entries</small></div><label className="f3-search"><Search size={15}/><input placeholder="Find technology…" aria-label="Find technology" value={skillSearch} onChange={e=>setSkillSearch(e.target.value)}/></label><select aria-label="Technology category" value={skillCategory} onChange={e=>setSkillCategory(e.target.value)}>{['All',...TECH_CATEGORIES].map(x=><option key={x}>{x}</option>)}</select><div className="f3-add-grid">{skills.map(x=><button key={x.label} className={'f3-button '+(profile.skills.includes(x.label)?'active':'')} onClick={()=>changeProfile({skills:profile.skills.includes(x.label)?profile.skills.filter(y=>y!==x.label):[...profile.skills,x.label]})}>{profile.skills.includes(x.label)?<Check size={13}/>:<Plus size={13}/>} {x.label}</button>)}</div><small className="f3-muted">Up to 80 results shown; narrow your search or category.</small>
 </>}
 {tab==='art'&&<>
 <div className="f3-section-head"><h2>Artwork laboratory</h2></div><p className="f3-muted">Personalized artwork becomes real SVG files in the ZIP. Editing art switches to Personalized kit, so the Markdown cannot point to nonexistent images.</p><Field label="Cover title"><input value={doc.header} placeholder={profile.title||profile.name} onChange={e=>setArt({header:e.target.value})}/></Field><Field label="Subtitle"><input value={doc.subtitle} placeholder={profile.role} onChange={e=>setArt({subtitle:e.target.value})}/></Field><Field label="Graphic form"><select value={doc.shape} onChange={e=>setArt({shape:e.target.value})}>{SHAPES.map(x=><option key={x}>{x}</option>)}</select></Field><div className="f3-filter-grid"><Field label="Font"><select value={doc.font} onChange={e=>setArt({font:e.target.value as ForgeDocument['font']})}><option>sans</option><option>serif</option><option>mono</option></select></Field><Field label="Alignment"><select value={doc.align} onChange={e=>setArt({align:e.target.value as ForgeDocument['align']})}><option>left</option><option>center</option></select></Field></div><Field label={'Height · '+doc.height+'px'}><input type="range" min={150} max={340} value={doc.height} onChange={e=>setArt({height:+e.target.value})}/></Field><Field label={'Font size · '+doc.size+'px'}><input type="range" min={24} max={58} value={doc.size} onChange={e=>setArt({size:+e.target.value})}/></Field><label className="f3-check"><input type="checkbox" checked={doc.animate} onChange={e=>setArt({animate:e.target.checked})}/> Gentle animated accent</label>
 <div className="f3-filter-grid"><Field label="Background color"><input type="color" value={doc.customBg||palette.bg} onChange={e=>setArt({customBg:e.target.value})}/></Field><Field label="Text color"><input type="color" value={doc.customInk||palette.ink} onChange={e=>setArt({customInk:e.target.value})}/></Field><Field label="Accent color"><input type="color" value={doc.customAccent||palette.accent} onChange={e=>setArt({customAccent:e.target.value})}/></Field><Field label="Second accent"><input type="color" value={doc.customAccent2||palette.accent2} onChange={e=>setArt({customAccent2:e.target.value})}/></Field></div><label className="f3-check"><input type="checkbox" checked={doc.gradient} onChange={e=>setArt({gradient:e.target.checked})}/> Gradient background</label><Field label="Animation style"><select value={doc.motion} onChange={e=>setArt({motion:e.target.value as ForgeDocument['motion'],animate:true})}>{['pulse','fade','slide','twinkle'].map(x=><option key={x}>{x}</option>)}</select></Field><Button onClick={()=>setArt({customBg:'',customInk:'',customAccent:'',customAccent2:''})}>Reset custom colors</Button><div className="f3-palettes">{PALETTES.map(p=><button key={p.id} aria-label={p.name} aria-pressed={doc.palette===p.id} className={doc.palette===p.id?'picked':''} onClick={()=>setArt({palette:p.id})}><i style={{background:p.bg}}/><i style={{background:p.accent}}/><i style={{background:p.accent2}}/></button>)}</div><Button onClick={()=>{if(!doc.blocks.some(b=>b.kind==='cover'))patch({blocks:[makeBlock('cover',safeId(),blueprint),...doc.blocks],mode:'kit'});else notify('Cover is already in the design.')}}><Plus size={14}/> Add cover layer</Button><Button onClick={()=>{patch({blocks:[...doc.blocks,makeBlock('full-art',safeId(),blueprint)],mode:'kit'});notify('Dual light/dark illustration added.')}}><Plus size={14}/> Add illustrated identity board</Button>
 </>}
 {tab==='widgets'&&<>
 <div className="f3-section-head"><h2>Widget market</h2></div><p className="f3-muted">Optional public services, original assets and automated kits. External images may be cached, unavailable or share requests with their provider.</p>
 <label className="f3-search"><Search size={15}/><input placeholder="Find widgets…" aria-label="Find widgets" value={widgetSearch} onChange={e=>setWidgetSearch(e.target.value)}/></label>
 {Object.entries(BLOCK_GROUPS).filter(([g])=>g.includes('widget')||g.includes('kit')).map(([g,items])=><section key={g}><h3>{g}</h3><div className="f3-widget-list">{items.filter(k=>BLOCK_LABELS[k].toLowerCase().includes(widgetSearch.toLowerCase())).map(k=><button key={k} onClick={()=>addBlock(k)} className="f3-widget"><div><b>{BLOCK_LABELS[k]}</b><small>{widgetDesc[k]}</small><span className="f3-label">{['snake','game','trophy','graph','top-repos'].includes(k)?'LIVE KIT':EXTERNAL_KINDS.includes(k)?'OPTIONAL PROVIDER':'NATIVE'}</span></div><Plus size={18}/></button>)}</div></section>)}
 </>}
 </div></aside>
 <section className="f3-canvas" aria-label="README preview">
 <div className="f3-canvas-bar"><div className="f3-inline"><Button title="Undo" disabled={!history.length} onClick={undo}><Undo2 size={17}/></Button><Button title="Redo" disabled={!redo.length} onClick={redoAction}><Redo2 size={17}/></Button><span className="f3-current">{blueprint.name}</span></div><div className="f3-inline"><Button title="GitHub light appearance" kind={!dark?'active':''} onClick={()=>setDark(false)}><Sun size={16}/></Button><Button title="GitHub dark appearance" kind={dark?'active':''} onClick={()=>setDark(true)}><Moon size={16}/></Button><Button title="Desktop preview" kind={!narrow?'active':''} onClick={()=>setNarrow(false)}><Monitor size={16}/></Button><Button title="Mobile preview" kind={narrow?'active':''} onClick={()=>setNarrow(true)}><Smartphone size={16}/></Button></div></div>
 <div className="f3-canvas-meta"><div className="f3-inline"><GitBranch size={16}/><span>{profile.username||'username'} / README.md</span></div><div className="f3-inline"><Button kind={viewMode==='preview'?'active':''} onClick={()=>setViewMode('preview')}><Eye size={14}/> Preview</Button><Button kind={viewMode==='markdown'?'active':''} onClick={()=>setViewMode('markdown')}><Code size={14}/> Markdown</Button></div></div>
 <div className="f3-stage"><div className={'f3-frame '+(narrow?'narrow':'')} hidden={viewMode!=='preview'}><iframe title="GitHub README render preview" srcDoc={SHELL} ref={frame} onLoad={()=>setReady(true)} sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer"/></div>{viewMode==='markdown'&&<pre className="f3-source" tabIndex={0}>{result.markdown}</pre>}</div>
 <div className="f3-canvas-bottom"><span>GitHub-style approximation • {result.markdown.split('\n').length} lines • {result.assets.length} SVGs</span><span>{result.external.length?result.external.length+' optional image hosts':'No external widget providers'}</span></div>
 </section>
 <aside className="f3-export">
 <div className="f3-section-head"><h2>Export studio</h2></div><p className="f3-muted">Use a format that matches where your actual art is stored.</p>
 {([{id:'copy',name:'Copy-ready',desc:'Native layout + hosted cover. Paste into README.md.'},{id:'kit',name:'Personalized ZIP',desc:'Custom illustrations, local assets and Markdown.'},{id:'live',name:'Live profile kit',desc:'Personalized files + optional scheduled GitHub Actions.'}] as const).map(x=><button className={'f3-export-option '+(doc.mode===x.id?'picked':'')} key={x.id} onClick={()=>patch({mode:x.id as ForgeMode})} aria-pressed={doc.mode===x.id}><b>{x.name}</b><small>{x.desc}</small></button>)}
 <Button kind="f3-primary wide" onClick={download}><Download size={17}/>{doc.mode==='copy'?'Download README.md':'Download complete ZIP'}</Button><Button disabled={doc.mode!=='copy'} kind="wide" onClick={()=>void copy()}><Copy size={16}/> Copy Markdown</Button>
 <div className="f3-checks"><span><Check size={14}/> No README CSS or JavaScript</span><span><Check size={14}/> Native readable content</span><span><Check size={14}/> Meaningful image alt text</span></div>
 {result.warnings.map((w,i)=><p key={i} className="f3-warning">{w}</p>)}
 {result.external.length>0&&<details className="f3-fold"><summary>External image hosts</summary>{result.external.map(x=><small key={x}>{x}<br/></small>)}</details>}
 <hr/><div className="f3-section-head"><h3>Saved designs</h3></div><Field label="Draft name"><input value={draftName} placeholder="My next design" onChange={e=>setDraftName(e.target.value)}/></Field><Button kind="wide" onClick={save}><Save size={15}/> Save named draft</Button>
 {drafts.map((x,i)=><div key={x.name} className="f3-draft"><button onClick={()=>restore(x.data)}>{x.name}</button><Button title={'Delete draft '+x.name} onClick={()=>{const next=drafts.filter((_,n)=>n!==i);try{localStorage.setItem(DRAFTS_KEY,JSON.stringify(next));setDrafts(next)}catch{notify('Storage unavailable.',true)}}}><Trash2 size={13}/></Button></div>)}
 <Button kind="wide" onClick={()=>dl(JSON.stringify({profile,document:doc},null,2),'readmeforge.design.json','application/json')}><Download size={14}/> Export editable JSON</Button><Button kind="wide" onClick={()=>fileInput.current?.click()}><RefreshCw size={14}/> Import design JSON</Button><input type="file" accept="application/json,.json" hidden ref={fileInput} onChange={e=>void importFile(e)}/>
 <hr/><h3>Compatibility first</h3><p className="f3-muted">GitHub controls the page background and body font. Real color and illustrations live in in-image artwork. Live kits require an enabled repository workflow; run it manually first.</p><a href="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/quickstart-for-writing-on-github" target="_blank" rel="noreferrer">GitHub formatting guide <ArrowUpRight size={12}/></a>
 </aside>
 </div>
 <footer className="f3-footer"><Brand/><span>Designed by GameSite Online · Fahad Mohammed</span><a href="https://github.com/gamesiteonline/readmeforge" target="_blank" rel="noreferrer"><GitBranch size={15}/> Source repository</a></footer>
 </div>
}

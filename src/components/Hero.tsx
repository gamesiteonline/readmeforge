import { ArrowUpRight, Sparkles, Package, Palette, ShieldCheck, ChevronRight } from 'lucide-react';
import type { Profile, ThemeId } from '../lib/types';
import { THEMES, THEME_BY_ID } from '../lib/themes/meta';
import { ThemePoster } from './ThemePoster';
interface HeroProps { profile:Profile; theme:ThemeId; onThemeChange:(theme:ThemeId)=>void; }
const FEATURED=['cosmic','blueprint','pixel-quest','neubrutalism','mosaic-indigo','cover-story','arcana-night','lab-notes-dark','matchday'];
export function Hero({profile,theme,onThemeChange}:HeroProps){
 const active=THEME_BY_ID[theme];
 return <section className="hero forge-hero" aria-labelledby="hero-title">
   <div className="container forge-hero__inner">
    <div className="forge-hero__copy">
     <div className="forge-kicker"><span className="forge-status"/><span>READMEFORGE STUDIO</span><span className="forge-version">V2.1</span></div>
     <h1 id="hero-title">Your code.<br/><span>Your identity.</span></h1>
     <p>Turn your GitHub profile into an exceptional digital front page. Curate your story, explore <strong>{THEMES.length} original design directions</strong>, and export a complete, ready-to-commit kit.</p>
     <div className="forge-hero__actions"><a href="#studio" className="btn btn--primary btn--large">Launch studio <ArrowUpRight size={20}/></a><a href="#themes" className="btn btn--ghost btn--large">Browse themes <ChevronRight size={18}/></a></div>
     <div className="forge-hero__proof"><span><ShieldCheck size={16}/> No account</span><span><Package size={16}/> Complete export</span><span><Palette size={16}/> 100 themes</span></div>
    </div>
    <div className="forge-hero__art">
      <div className="forge-orbit forge-orbit--one"/><div className="forge-orbit forge-orbit--two"/>
      <div className="forge-window"><div className="forge-window__top"><span><i/><i/><i/></span><code>~/profile/README.md</code><span className="forge-live"><Sparkles size={13}/> Live</span></div>
      <div className="forge-window__canvas"><ThemePoster theme={theme} profile={profile}/></div>
      <div className="forge-window__foot"><span>01 / GITHUB ARTWORK</span><strong>{active.name}</strong><span>{active.tag}</span></div></div>
      <div className="forge-swatches" aria-label="Featured themes">{FEATURED.filter(id=>THEME_BY_ID[id]).map(id=><button key={id} title={THEME_BY_ID[id].name} aria-label={'Preview '+THEME_BY_ID[id].name} aria-pressed={id===theme} className={id===theme?'is-active':''} onClick={()=>onThemeChange(id)}><span style={{background:'linear-gradient(135deg,'+THEME_BY_ID[id].palette.join(',')+')'}}/></button>)}</div>
    </div>
   </div>
   <div className="forge-band"><div className="container"><span>01 <strong>Design.</strong></span><span>02 <strong>Customize.</strong></span><span>03 <strong>Export.</strong></span><span>04 <strong>Make it yours.</strong></span></div></div>
 </section>
}

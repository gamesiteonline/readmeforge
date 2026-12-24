import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, CircleAlert } from 'lucide-react';
import { createFahadProfile } from './data/fahad';
import type { Profile, ThemeId } from './lib/types';
import { generateGitHubReadme, type ExportMode } from './lib/githubExport';
import { generateThemeAssets, generateHostedThemeAssets, HOSTED_ART_BASE, KIT_ART_BASE } from './lib/svgAssets';
import { createZip } from './lib/zip';
import { DesignStudio } from './components/DesignStudio';
import { DOC_KEY, parseDesign } from './lib/forgeStudio';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Studio } from './components/Studio';
import { ThemeGallery } from './components/ThemeGallery';
import { HowItWorks } from './components/HowItWorks';
import { Footer } from './components/Footer';
import { blankProfile, parseWorkspace, readSavedDraft, readFavorites, makeCompleteKit, DRAFT_KEY, FAVORITES_KEY } from './lib/workspace';
import type { ViewMode } from './components/PreviewPane';

interface ToastState {
  id: number;
  message: string;
  tone: 'ok' | 'error';
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // The async clipboard can be blocked in embedded or non-secure frames.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function App() {
  const [restored] = useState(() => { try {return readSavedDraft(localStorage)} catch {return null} });
  const [profile, setProfile] = useState<Profile>(() => {try { const current=localStorage.getItem(DOC_KEY); if(current)return parseDesign(current).profile; }catch{} return restored?.profile ?? createFahadProfile();});
  const [classic,setClassic]=useState(false);
  const [theme, setTheme] = useState<ThemeId>(restored?.theme ?? 'cosmic');
  const [favorites, setFavorites] = useState<string[]>(() => {try{return readFavorites(localStorage)}catch{return []}});
  const [saved, setSaved] = useState(Boolean(restored));
  const [exportMode, setExportMode] = useState<ExportMode>('hosted');
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastTimer = useRef<number | null>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const markdown = useMemo(() => generateGitHubReadme(theme, profile, exportMode), [theme, profile, exportMode]);
  const kitAssets = useMemo(() => generateThemeAssets(theme, profile), [theme, profile]);
  const assets = useMemo(() => exportMode==='hosted'?generateHostedThemeAssets(theme):kitAssets, [theme, exportMode, kitAssets]);
  const assetBase = exportMode==='hosted'?HOSTED_ART_BASE:KIT_ART_BASE;

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'ok') => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const handleProfileChange = useCallback((patch: Partial<Profile>) => {
    setProfile((previous) => ({ ...previous, ...patch }));
  }, []);

  const handleLoadExample = useCallback(() => {
    setProfile(createFahadProfile());
    showToast('Fahad’s example is loaded.');
  }, [showToast]);

  const handleBlank = useCallback(() => {setProfile(blankProfile());showToast('New blank profile.');}, [showToast]);
  const toggleFavorite = useCallback((id:ThemeId) => {
    setFavorites(current=>{const next=current.includes(id)?current.filter(x=>x!==id):[...current,id];try{localStorage.setItem(FAVORITES_KEY,JSON.stringify(next))}catch{}return next;});
  },[]);
  const saveDraft=useCallback(()=>{try{localStorage.setItem(DRAFT_KEY,JSON.stringify({profile,theme}));setSaved(true);showToast('Draft saved on this device.')}catch{showToast('Could not save the draft. Storage may be blocked.','error')}},[profile,theme,showToast]);
  const clearDraft=useCallback(()=>{try{localStorage.removeItem(DRAFT_KEY);setSaved(false);showToast('Saved draft removed. Current editor preserved.')}catch{showToast('Could not clear storage.','error')}},[showToast]);
  const downloadFile=useCallback((data:BlobPart,name:string,type:string)=>{const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);},[]);
  const exportProfile=useCallback(()=>{downloadFile(JSON.stringify({profile,theme},null,2),'readmeforge-profile.json','application/json');showToast('Editable profile exported. Keep it private if it contains contact details.');},[profile,theme,downloadFile,showToast]);
  const importProfile=useCallback(async(file:File)=>{try{if(file.size>512000)throw new Error('File too large');const next=parseWorkspace(await file.text());setProfile(next.profile);setTheme(next.theme);showToast('Profile imported.')}catch{showToast('Invalid or oversized ReadmeForge profile file.','error')}},[showToast]);
  const completeKit=useCallback(()=>{downloadFile(makeCompleteKit(generateGitHubReadme(theme,profile,'kit'),kitAssets),'readmeforge-'+theme+'-complete.zip','application/zip');showToast('Complete kit downloaded: README and artwork.');},[profile,kitAssets,theme,downloadFile,showToast]);
  const handleThemeChange = useCallback((next: ThemeId) => {
    setTheme(next);
  }, []);

  const handleGallerySelect = useCallback((next: ThemeId) => {
    setTheme(next);
    window.setTimeout(() => {
      document.getElementById('studio')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 40);
  }, []);

  const handleCopy = useCallback(async () => {
    const ok = await copyToClipboard(markdown);
    if (!ok) {
      setViewMode('markdown');
      showToast('Copy was blocked. Select the Markdown in the Markdown tab instead.', 'error');
      return;
    }
    setCopied(true);
    showToast('README.md copied. Paste it into your GitHub README.');
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
  }, [markdown, showToast]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'README.md';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('README.md downloaded.');
  }, [markdown, showToast]);

  const handleDownloadAssets = useCallback(() => {
    if (!kitAssets.length) return;
    const zip = createZip(
      kitAssets.map((asset) => ({ name: `assets/readme/${asset.filename}`, data: asset.svg })),
    );
    const blob = new Blob([zip], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `readmeforge-${theme}-svg-kit.zip`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('SVG kit downloaded. Commit the assets/readme folder to your profile repo.');
  }, [kitAssets, theme, showToast]);

  return (
    <div className="app" id="top">
      {classic ? <>
      <button className="f3-return" onClick={()=>{setClassic(false);window.scrollTo(0,0)}}>← Return to Design Gallery</button>
      <a className="skip-link" href="#studio">
        Skip to the studio
      </a>
      <Header />
      <main>
        <Hero profile={profile} theme={theme} onThemeChange={handleThemeChange} />
        <Studio
          profile={profile}
          theme={theme}
          markdown={markdown}
          viewMode={viewMode}
          copied={copied}
          onProfileChange={handleProfileChange}
          onLoadExample={handleLoadExample}
          onThemeChange={handleThemeChange}
          onViewModeChange={setViewMode}
          onCopy={handleCopy}
          onDownload={handleDownload}
          assets={assets}
          assetBase={assetBase}
          exportMode={exportMode}
          onExportModeChange={setExportMode}
          onDownloadAssets={handleDownloadAssets}
          onCompleteKit={completeKit}
          onBlank={handleBlank}
          saved={saved}
          onSaveDraft={saveDraft}
          onClearDraft={clearDraft}
          onExportProfile={exportProfile}
          onImportProfile={importProfile}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />
        <ThemeGallery profile={profile} theme={theme} onSelect={handleGallerySelect} favorites={favorites} onToggleFavorite={toggleFavorite} />
        <HowItWorks />
      </main>
      <Footer />
      </> : <DesignStudio profile={profile} onProfileChange={setProfile} onLegacy={()=>{setClassic(true);window.scrollTo(0,0)}} notify={(message,error)=>showToast(message,error?'error':'ok')}/>}

      <div className="toast-wrap" role="status" aria-live="polite" aria-atomic="true">
        {toast ? (
          <div key={toast.id} className={`toast${toast.tone === 'error' ? ' toast--error' : ''}`}>
            {toast.tone === 'error' ? (
              <CircleAlert size={16} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={16} aria-hidden="true" />
            )}
            {toast.message}
          </div>
        ) : null}
      </div>
    </div>
  );
}

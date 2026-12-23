import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, CircleAlert } from 'lucide-react';
import { createFahadProfile } from './data/fahad';
import type { Profile, ThemeId } from './lib/types';
import { generateReadme } from './lib/markdown';
import { generateThemeAssets } from './lib/svgAssets';
import { createZip } from './lib/zip';
import { getView } from './lib/view';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Studio } from './components/Studio';
import { ThemeGallery } from './components/ThemeGallery';
import { HowItWorks } from './components/HowItWorks';
import { Footer } from './components/Footer';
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
  const [profile, setProfile] = useState<Profile>(() => createFahadProfile());
  const [theme, setTheme] = useState<ThemeId>('cosmic');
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

  const markdown = useMemo(() => generateReadme(theme, profile), [theme, profile]);
  const assets = useMemo(() => generateThemeAssets(theme, profile), [theme, profile]);
  const assetBase = useMemo(() => getView(profile).assetBase, [profile]);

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
    if (!assets.length) return;
    const zip = createZip(
      assets.map((asset) => ({ name: `assets/readme/${asset.filename}`, data: asset.svg })),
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
  }, [assets, theme, showToast]);

  return (
    <div className="app" id="top">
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
          onDownloadAssets={handleDownloadAssets}
        />
        <ThemeGallery profile={profile} theme={theme} onSelect={handleGallerySelect} />
        <HowItWorks />
      </main>
      <Footer />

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

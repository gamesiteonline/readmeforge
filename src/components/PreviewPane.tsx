import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, Copy, Download, GitBranch, ShieldCheck, Smartphone, Monitor, Package, Code } from 'lucide-react';
import type { ThemeId } from '../lib/types';
import type { ExportMode } from '../lib/githubExport';
import type { ThemeAsset } from '../lib/svgAssets';
import { THEME_BY_ID } from '../lib/themes/meta';
import { applyPreviewDocument } from '../lib/preview';

export type ViewMode = 'preview' | 'markdown';

/** Inline sandbox shell; the parent writes the sanitized README and theme CSS into it. */
const PREVIEW_SHELL = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="referrer" content="no-referrer" />
    <title>README preview</title>
  </head>
  <body>
    <main id="readme-root" class="readme"></main>
  </body>
</html>`;

interface PreviewPaneProps {
  themeId: ThemeId;
  markdown: string;
  username: string;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
  assets: ThemeAsset[];
  assetBase: string;
  exportMode: ExportMode; onExportModeChange:(mode:ExportMode)=>void;
  onDownloadAssets: () => void;
  onCompleteKit: () => void;
}

export function PreviewPane({
  themeId,
  markdown,
  username,
  viewMode,
  onViewModeChange,
  copied,
  onCopy,
  onDownload,
  assets,
  assetBase, exportMode,onExportModeChange,
  onDownloadAssets,onCompleteKit,
}: PreviewPaneProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [frameReady, setFrameReady] = useState(false);
  const [narrow,setNarrow]=useState(false);
  const [dark,setDark]=useState(true);
  const themeMeta = THEME_BY_ID[themeId];

  const stats = useMemo(() => {
    const bytes = new TextEncoder().encode(markdown).length;
    return {
      lines: markdown.split('\n').length,
      size: bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`,
    };
  }, [markdown]);

  useEffect(() => {
    if (!frameReady) return;
    const iframe = iframeRef.current;
    if (!iframe) return;

    const timer = window.setTimeout(() => {
      const doc = iframe.contentDocument;
      if (!doc) return;
      applyPreviewDocument(doc, themeId, markdown, assets, dark);
    }, 110);

    return () => window.clearTimeout(timer);
  }, [frameReady, themeId, markdown, assets,dark]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next: ViewMode = viewMode === 'preview' ? 'markdown' : 'preview';
    onViewModeChange(next);
    window.requestAnimationFrame(() => {
      document.getElementById(`preview-tab-${next}`)?.focus();
    });
  };

  const cleanUsername = username.trim().replace(/^@/, '') || 'username';

  return (
    <section id="studio-preview" className="preview panel" aria-labelledby="preview-title">
      <header className="preview__head">
        <div className="preview__meta">
          <span className="preview__live" id="preview-title">
            <span className="pulse-dot" aria-hidden="true" />
            Live preview
          </span>
          <span className="preview__theme">{themeMeta.name}</span>
        </div>

        <div
          className="segmented"
          role="tablist"
          aria-label="Preview mode"
          onKeyDown={handleTabKeyDown}
        >
          <button
            type="button"
            role="tab"
            id="preview-tab-preview"
            aria-selected={viewMode === 'preview'}
            aria-controls="preview-panel-preview"
            tabIndex={viewMode === 'preview' ? 0 : -1}
            className={viewMode === 'preview' ? 'is-active' : ''}
            onClick={() => onViewModeChange('preview')}
          >
            Preview
          </button>
          <button
            type="button"
            role="tab"
            id="preview-tab-markdown"
            aria-selected={viewMode === 'markdown'}
            aria-controls="preview-panel-markdown"
            tabIndex={viewMode === 'markdown' ? 0 : -1}
            className={viewMode === 'markdown' ? 'is-active' : ''}
            onClick={() => onViewModeChange('markdown')}
          >
            Markdown
          </button>
        </div>

        <div className="preview__actions">
          <button type="button" className="btn btn--ghost btn--small" aria-pressed={dark} onClick={()=>{setDark(!dark);onViewModeChange('preview')}} title="Switch GitHub light/dark appearance"><Code size={15}/> {dark?'Dark mode':'Light mode'}</button>
          <button type="button" className="btn btn--ghost btn--small device-toggle" aria-pressed={narrow} onClick={()=>setNarrow(!narrow)} title="Toggle phone-width preview">{narrow?<Monitor size={15}/>:<Smartphone size={15}/>} {narrow?'Desktop':'Phone'}</button>
          <button type="button" className="btn btn--ghost btn--small" onClick={onCompleteKit}><Package size={15}/> Personalized ZIP</button>
          <button
            type="button"
            className="btn btn--primary btn--small preview__copy"
            onClick={onCopy}
            disabled={exportMode==='kit'} title={exportMode==='kit'?'Personalized artwork needs the complete ZIP':'Copies a self-contained hosted-art README'}
            aria-label="Copy README.md to clipboard"
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy README.md'}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--small preview__download"
            onClick={onDownload}
            disabled={exportMode==='kit'}
            aria-label="Download README.md"
          >
            <Download size={14} aria-hidden="true" />
            Download .md
          </button>
          {exportMode==='kit' && assets.length ? (
            <button
              type="button"
              className="btn btn--ghost btn--small preview__assets-btn"
              onClick={onDownloadAssets}
              title={`Download ${assets.length} SVG files for ${themeMeta.name}`}
              aria-label={`Download the ${assets.length} SVG image files for this theme`}
            >
              <Download size={14} aria-hidden="true" />
              Artwork kit
            </button>
          ) : null}
        </div>
      </header>

      <div className="preview__mode-notice" role="group" aria-label="Artwork publishing mode">
        <div className="segmented">
          <button type="button" className={exportMode==='hosted'?'is-active':''} aria-pressed={exportMode==='hosted'} onClick={()=>onExportModeChange('hosted')}>Copy-ready</button>
          <button type="button" className={exportMode==='kit'?'is-active':''} aria-pressed={exportMode==='kit'} onClick={()=>onExportModeChange('kit')}>Personalized kit</button>
        </div>
        <p>{exportMode==='hosted'?'Copy and paste anywhere. The theme artwork is already hosted; GitHub controls the page background.':'Upload README.md and the assets/readme folder from the ZIP together. The paths work on any repo and branch.'}</p>
      </div>
      <div className="preview__window">
        <div className="window-bar" aria-hidden="true">
          <span className="window-dots"><i /><i /><i /></span>
          <span className="window-path">
            <GitBranch size={12} />
            github.com/<strong>{cleanUsername}</strong>/README.md
          </span>
          <span className="window-badge">{dark?'GitHub dark':'GitHub light'}</span>
        </div>

        <div className="preview__stage">
          <div
            className={"preview__frame"+(narrow?" preview__frame--narrow":"")}
            id="preview-panel-preview"
            role="tabpanel"
            aria-labelledby="preview-tab-preview"
            hidden={viewMode !== 'preview'}
          >
            <iframe
              ref={iframeRef}
              title={`Live preview of the ${themeMeta.name} README`}
              srcDoc={PREVIEW_SHELL}
              referrerPolicy="no-referrer"
              sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              onLoad={() => setFrameReady(true)}
            />
          </div>
          <div
            className="preview__markdown"
            id="preview-panel-markdown"
            role="tabpanel"
            aria-labelledby="preview-tab-markdown"
            hidden={viewMode !== 'markdown'}
          >
            <pre tabIndex={0} aria-label="Generated README Markdown">
              <code>{markdown}</code>
            </pre>
          </div>
        </div>
      </div>

      <footer className="preview__foot">
        <span>
          <ShieldCheck size={13} aria-hidden="true" />
          GitHub-style preview · page colors follow GitHub
        </span>
        {assets.length ? (
          <span className="preview__asset-info" title={assetBase}>
            {exportMode==='hosted'?assets.length+' hosted images · no upload needed':assets.length+' SVG files included in ZIP'}
          </span>
        ) : (
          <span>Uses built-in image services</span>
        )}
        <span>
          {stats.lines} lines · {stats.size}
        </span>
      </footer>
    </section>
  );
}

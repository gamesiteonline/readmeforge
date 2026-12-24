import { useDeferredValue, useMemo, useState } from 'react';
import { Eye, LockKeyhole, Palette, PenLine, Search, Star, FilePlus, Save, Upload, Package, Download, Trash2 } from 'lucide-react';
import type { Profile, ThemeId } from '../lib/types';
import type { ExportMode } from '../lib/githubExport';
import type { ThemeAsset } from '../lib/svgAssets';
import { THEMES } from '../lib/themes/meta';
import { FAMILY_LABELS, FAMILY_ORDER, SYSTEM_BY_ID } from '../lib/themes/system';
import { Editor } from './Editor';
import { PreviewPane, type ViewMode } from './PreviewPane';

interface StudioProps {
  profile: Profile;
  theme: ThemeId;
  markdown: string;
  viewMode: ViewMode;
  copied: boolean;
  onProfileChange: (patch: Partial<Profile>) => void;
  onLoadExample: () => void;
  onThemeChange: (theme: ThemeId) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onCopy: () => void;
  onDownload: () => void;
  assets: ThemeAsset[];
  assetBase: string;
  exportMode: ExportMode; onExportModeChange:(mode:ExportMode)=>void;
  onDownloadAssets: () => void;
  onCompleteKit: () => void; onBlank:()=>void; saved:boolean; onSaveDraft:()=>void; onClearDraft:()=>void; onExportProfile:()=>void; onImportProfile:(file:File)=>void;
  favorites:string[]; onToggleFavorite:(id:ThemeId)=>void;
}

function familyOf(themeId: ThemeId): string {
  return SYSTEM_BY_ID[themeId]?.family ?? 'classic';
}

export function Studio({
  profile,
  theme,
  markdown,
  viewMode,
  copied,
  onProfileChange,
  onLoadExample,
  onThemeChange,
  onViewModeChange,
  onCopy,
  onDownload,
  assets,
  assetBase, exportMode, onExportModeChange,
  onDownloadAssets,onCompleteKit,onBlank,saved,onSaveDraft,onClearDraft,onExportProfile,onImportProfile,favorites,onToggleFavorite,
}: StudioProps) {
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState('all');
  const [onlyFavorites,setOnlyFavorites]=useState(false);
  const deferredQuery = useDeferredValue(query);

  const families = useMemo(
    () =>
      FAMILY_ORDER.map((id) => ({
        id,
        label: FAMILY_LABELS[id] ?? id,
        count: THEMES.filter((item) => familyOf(item.id) === id).length,
      })).filter((entry) => entry.count > 0),
    [],
  );

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return THEMES.filter((item) => {
      if(onlyFavorites&&!favorites.includes(item.id))return false;
      const itemFamily = familyOf(item.id);
      if (family !== 'all' && itemFamily !== family) return false;
      if (!q) return true;
      return `${item.name} ${item.tag} ${item.blurb} ${FAMILY_LABELS[itemFamily] ?? itemFamily}`
        .toLowerCase()
        .includes(q);
    });
  }, [deferredQuery, family,onlyFavorites,favorites]);

  return (
    <section id="studio" className="section studio" aria-labelledby="studio-title">
      <div className="container container--wide">
        <div className="studio__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              The studio
            </p>
            <h2 id="studio-title">
              Write it. Pick a world. <em>Ship it.</em>
            </h2>
            <p className="section-heading__lead">
              Copy a README that uses hosted artwork, or download a personalized ZIP. Both are built for GitHub's real rendering. Drafts are saved only on request.
            </p>
          </div>
          <span className="studio__trust">
            <LockKeyhole size={14} aria-hidden="true" />
            Runs in your browser
          </span>
        </div>

        <div className="project-toolbar">
          <button className="btn btn--ghost btn--small" onClick={onBlank}><FilePlus size={15}/> New blank</button>
          <button className="btn btn--ghost btn--small" onClick={onSaveDraft}><Save size={15}/> Save draft</button>
          {saved&&<button className="btn btn--ghost btn--small" onClick={onClearDraft}><Trash2 size={14}/> Forget saved draft</button>}
          <label className="btn btn--ghost btn--small import-label"><Upload size={14}/> Import JSON<input type="file" accept=".json,application/json" aria-label="Import editable profile JSON" onChange={event=>{const file=event.target.files?.[0];if(file)onImportProfile(file);event.target.value='';}}/></label>
          <button className="btn btn--ghost btn--small" onClick={onExportProfile}><Download size={14}/> Export profile</button>
          <span className="project-toolbar__spacer"/>
          <button className="btn btn--primary btn--small" onClick={onCompleteKit}><Package size={16}/> Personalized ZIP</button>
        </div>
        <div className="theme-dock" role="group" aria-label="Theme picker">
          <div className="theme-dock__top">
            <span className="theme-dock__label">
              <Palette size={14} aria-hidden="true" />
              Theme
            </span>
            <label className="theme-dock__search">
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${THEMES.length} themes...`}
                aria-label="Search themes"
              />
            </label>
            <select
              className="theme-dock__family"
              value={family}
              onChange={(event) => setFamily(event.target.value)}
              aria-label="Filter themes by layout family"
            >
              <option value="all">All families ({THEMES.length})</option>
              {families.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.label} ({entry.count})
                </option>
              ))}
            </select>
            <button className={'theme-chip favorite-filter'+(onlyFavorites?' is-active':'')} aria-pressed={onlyFavorites} onClick={()=>setOnlyFavorites(v=>!v)}><Star size={14} fill={onlyFavorites?'currentColor':'none'}/> Favorites ({favorites.length})</button>
            <button className="theme-chip favorite-filter" onClick={()=>onToggleFavorite(theme)} aria-label={favorites.includes(theme)?'Remove selected theme from favorites':'Save selected theme to favorites'}><Star size={15} fill={favorites.includes(theme)?'currentColor':'none'}/></button>
            <span className="theme-dock__count" role="status">
              {filtered.length} shown
            </span>
          </div>

          {filtered.length ? (
            <div className="theme-dock__chips">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`theme-chip${theme === item.id ? ' is-active' : ''}`}
                  onClick={() => onThemeChange(item.id)}
                  aria-pressed={theme === item.id}
                  title={`${FAMILY_LABELS[familyOf(item.id)] ?? item.id} · ${item.tag}`}
                >
                  <span
                    className="theme-chip__swatch"
                    aria-hidden="true"
                    style={{
                      background: `linear-gradient(135deg, ${item.palette[0]} 0 34%, ${item.palette[1]} 34% 67%, ${item.palette[2]} 67%)`,
                    }}
                  />
                  {item.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="theme-dock__empty">
              No themes match that search.{' '}
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFamily('all');setOnlyFavorites(false);
                }}
              >
                Show all themes
              </button>
            </p>
          )}
        </div>

        <div className="workspace">
          <Editor profile={profile} onChange={onProfileChange} onLoadExample={onLoadExample} />
          <PreviewPane
            themeId={theme}
            markdown={markdown}
            username={profile.username}
            viewMode={viewMode}
            onViewModeChange={onViewModeChange}
            copied={copied}
            onCopy={onCopy}
            onDownload={onDownload}
            assets={assets}
            assetBase={assetBase}
            exportMode={exportMode} onExportModeChange={onExportModeChange}
            onDownloadAssets={onDownloadAssets} onCompleteKit={onCompleteKit}
          />
        </div>
      </div>

      <nav className="mobile-dock" aria-label="Jump between editor and preview">
        <a href="#studio-editor">
          <PenLine size={14} aria-hidden="true" />
          Edit
        </a>
        <a href="#studio-preview">
          <Eye size={14} aria-hidden="true" />
          Preview
        </a>
      </nav>
    </section>
  );
}

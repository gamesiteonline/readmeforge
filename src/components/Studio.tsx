import { Eye, LockKeyhole, Palette, PenLine } from 'lucide-react';
import type { Profile, ThemeId } from '../lib/types';
import type { ThemeAsset } from '../lib/svgAssets';
import { THEMES } from '../lib/themes/meta';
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
  onDownloadAssets: () => void;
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
  assetBase,
  onDownloadAssets,
}: StudioProps) {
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
              Your words on the left, the finished README on the right. Everything updates as you
              type, and nothing leaves this browser.
            </p>
          </div>
          <span className="studio__trust">
            <LockKeyhole size={14} aria-hidden="true" />
            Runs in your browser
          </span>
        </div>

        <div className="theme-dock" role="group" aria-label="Theme picker">
          <span className="theme-dock__label">
            <Palette size={14} aria-hidden="true" />
            Theme
          </span>
          <div className="theme-dock__chips">
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`theme-chip${theme === item.id ? ' is-active' : ''}`}
                onClick={() => onThemeChange(item.id)}
                aria-pressed={theme === item.id}
                title={item.tag}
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
            onDownloadAssets={onDownloadAssets}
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

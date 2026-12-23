import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import type { Profile, ThemeId } from '../lib/types';
import { THEMES } from '../lib/themes/meta';
import { SectionHeading } from './SectionHeading';
import { ThemePoster } from './ThemePoster';

interface ThemeGalleryProps {
  profile: Profile;
  theme: ThemeId;
  onSelect: (theme: ThemeId) => void;
}

export function ThemeGallery({ profile, theme, onSelect }: ThemeGalleryProps) {
  return (
    <section id="themes" className="section gallery" aria-labelledby="themes-title">
      <div className="container">
        <SectionHeading
          id="themes-title"
          eyebrow="Theme gallery"
          title={
            <>
              {THEMES.length} worlds. <em>One profile.</em>
            </>
          }
          lead="Every theme combines a layout family with a palette and type pack, so the structure changes too. Layout themes also ship downloadable SVG banners and section cards for GitHub."
        />

        <div className="gallery__grid">
          {THEMES.map((item, index) => {
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`theme-card${active ? ' is-active' : ''}`}
                onClick={() => onSelect(item.id)}
                aria-pressed={active}
                aria-label={`Use the ${item.name} theme. ${item.blurb}`}
              >
                <div className="theme-card__preview">
                  <ThemePoster theme={item.id} profile={profile} />
                  <span className="theme-card__tag">{item.tag}</span>
                  <span className="theme-card__state" aria-hidden="true">
                    {active ? (
                      <>
                        <Check size={13} /> Selected
                      </>
                    ) : (
                      <>
                        Try it <ArrowUpRight size={13} />
                      </>
                    )}
                  </span>
                </div>
                <div className="theme-card__body">
                  <div className="theme-card__heading">
                    <span className="theme-card__num">{String(index + 1).padStart(2, '0')}</span>
                    <h3>{item.name}</h3>
                  </div>
                  <p>{item.blurb}</p>
                  <div className="theme-card__foot">
                    <span className="theme-swatches" aria-hidden="true">
                      {item.palette.map((color) => (
                        <i key={color} style={{ background: color }} />
                      ))}
                    </span>
                    <span className="theme-card__cta" aria-hidden="true">
                      {active ? 'In the studio' : 'Open in studio'}
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

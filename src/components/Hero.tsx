import { ArrowDown, ArrowUpRight, Check, ShieldCheck } from 'lucide-react';
import type { Profile, ThemeId } from '../lib/types';
import { THEMES, THEME_BY_ID } from '../lib/themes/meta';
import { ThemePoster } from './ThemePoster';

interface HeroProps {
  profile: Profile;
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
}

const TICKER_WORDS = [
  'Cosmic Void',
  'Blueprint',
  'Pixel Quest',
  'Film Noir',
  'Solar',
  'Neubrutalism',
  'No login',
  'No code',
  'GitHub-safe',
];

export function Hero({ profile, theme, onThemeChange }: HeroProps) {
  const activeTheme = THEME_BY_ID[theme];

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__glow hero__glow--mint" />
        <span className="hero__glow hero__glow--ember" />
        <span className="hero__grid" />
      </div>

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow reveal">
            <span className="eyebrow__dot" aria-hidden="true" />
            GitHub profile builder
          </p>
          <h1 id="hero-title" className="hero__title reveal reveal--1">
            Forge a README they <em>remember.</em>
          </h1>
          <p className="hero__lead reveal reveal--2">
            Your work already speaks. Give it a front page. Choose one of {THEMES.length} complete
            themes, write your lines, and copy GitHub-ready Markdown. No code. No login.
          </p>
          <div className="hero__actions reveal reveal--3">
            <a className="btn btn--primary btn--large" href="#studio">
              Open the studio
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a className="btn btn--ghost btn--large" href="#themes">
              Explore the themes
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
          <ul className="hero__proof reveal reveal--4" aria-label="Good to know">
            <li>
              <span className="hero__check" aria-hidden="true"><Check size={12} /></span>
              No login
            </li>
            <li>
              <span className="hero__check" aria-hidden="true"><Check size={12} /></span>
              No code
            </li>
            <li>
              <span className="hero__check" aria-hidden="true"><Check size={12} /></span>
              GitHub-safe Markdown
            </li>
          </ul>
        </div>

        <div className="hero__stage reveal reveal--2">
          <div className="hero__halo" aria-hidden="true" />
          <div className="hero__frame" role="img" aria-label={`A preview of the ${activeTheme.name} theme`}>
            <div className="hero__frame-bar" aria-hidden="true">
              <span className="hero__frame-dots"><i /><i /><i /></span>
              <span className="hero__frame-file">README.md</span>
              <span className="hero__frame-state">live</span>
            </div>
            <div className="hero__frame-body">
              <ThemePoster theme={theme} profile={profile} />
            </div>
          </div>

          <div className="hero__chip hero__chip--live" aria-hidden="true">
            <span className="pulse-dot" />
            Live preview
          </div>
          <div className="hero__chip hero__chip--safe" aria-hidden="true">
            <ShieldCheck size={13} />
            GitHub-safe
          </div>

          <div className="hero__rail" role="group" aria-label="Preview a theme">
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`hero__rail-btn${theme === item.id ? ' is-active' : ''}`}
                onClick={() => onThemeChange(item.id)}
                aria-pressed={theme === item.id}
                aria-label={`Preview ${item.name}`}
                title={item.name}
              >
                <span
                  aria-hidden="true"
                  style={{
                    background: `linear-gradient(135deg, ${item.palette[0]} 0 34%, ${item.palette[1]} 34% 67%, ${item.palette[2]} 67%)`,
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="hero__ticker" aria-hidden="true">
        <div className="hero__ticker-track">
          {[0, 1].map((copy) => (
            <div className="hero__ticker-group" key={copy}>
              {TICKER_WORDS.map((word) => (
                <span key={`${copy}-${word}`}>
                  {word}
                  <i>✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

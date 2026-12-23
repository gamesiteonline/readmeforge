import { memo } from 'react';
import type { Profile, ThemeId } from '../lib/types';
import { getView } from '../lib/view';
import { generateThemeBanner } from '../lib/svgAssets';
import { SYSTEM_BY_ID } from '../lib/themes/system';

function cut(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

function Sprig({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      className={`bot-sprig bot-sprig--${side}`}
      viewBox="0 0 170 260"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M18 264C40 190 58 118 122 18"
        stroke="#8AA58A"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M51 172C22 165 12 142 16 116C44 122 58 144 51 172Z" fill="#9FB79B" />
      <path d="M67 139C96 133 114 111 116 85C87 91 69 110 67 139Z" fill="#B7C9AC" />
      <path d="M86 103C59 95 50 74 54 51C80 57 93 78 86 103Z" fill="#9FB79B" />
      <path d="M102 66C124 61 137 45 138 24C116 29 104 45 102 66Z" fill="#C6D5B8" />
      <circle cx="123" cy="17" r="10" fill="#E8B48F" />
      <circle cx="123" cy="17" r="4" fill="#C77B5C" />
    </svg>
  );
}

function ThemePosterBase({ theme, profile }: { theme: ThemeId; profile: Profile }) {
  const view = getView(profile);
  const title = cut(view.heroTitle, theme === 'brutalist' ? 11 : 18);
  const role = cut(view.role || 'Developer · Builder', 56);
  const name = cut(view.name || view.displayName, 26);
  const handle = cut(
    view.githubUsername || view.username.replace(/^@/, '') || 'yourhandle',
    24,
  );
  const skills = view.skills.length ? view.skills : ['Your', 'Stack', 'Here'];
  const bio = cut(view.bio || view.closing || 'Your work, with a front page to match.', 108);

  if (theme === 'cosmic') {
    const pills = [
      view.website ? 'PORTFOLIO' : '',
      view.github ? 'GITHUB' : '',
      view.email ? 'EMAIL' : '',
    ].filter(Boolean);
    return (
      <div className="poster poster--cosmic" aria-hidden="true">
        <div className="cosmic-stars" />
        <div className="cosmic-ring cosmic-ring--one" />
        <div className="cosmic-ring cosmic-ring--two" />
        <div className="cosmic-planet" />
        <div className="cosmic-content">
          <div className="cosmic-kicker">
            @{handle} <span>//</span> README
          </div>
          <div className={`cosmic-title${title.length > 9 ? ' is-long' : ''}`}>{title}</div>
          <div className="cosmic-role">{role}</div>
          <div className="cosmic-pills">
            {(pills.length ? pills : ['YOUR LINKS']).map((pill) => (
              <span key={pill}>{pill}</span>
            ))}
          </div>
        </div>
        <div className="cosmic-skills">{skills.slice(0, 5).join(' · ')}</div>
      </div>
    );
  }

  if (theme === 'brutalist') {
    return (
      <div className="poster poster--brutalist" aria-hidden="true">
        <div className="brut-top">
          <span>README.MD</span>
          <span className="brut-star">✦</span>
          <span>@{handle}</span>
        </div>
        <div className="brut-body">
          <span className="brut-cross brut-cross--one">+</span>
          <span className="brut-cross brut-cross--two">+</span>
          <div className={`brut-title${title.length > 7 ? ' is-long' : ''}`}>{title}</div>
          <div className="brut-role">{role}</div>
          <div className="brut-meta">
            <span>NO CODE</span>
            <span>RAW TYPE</span>
            <span>BUILT LOUD</span>
          </div>
        </div>
        <div className="brut-sticker">{name}</div>
        <div className="brut-bar" />
      </div>
    );
  }

  if (theme === 'terminal') {
    const topSkills = skills
      .slice(0, 5)
      .map((skill) => `[${cut(skill.toLowerCase().replace(/\s+/g, '-'), 14)}]`)
      .join(' ');
    return (
      <div className="poster poster--terminal" aria-hidden="true">
        <div className="term-scan" />
        <div className="term-bar">
          <span className="term-dots"><i /><i /><i /></span>
          <span className="term-file">guest@readme: ~/profile</span>
        </div>
        <div className="term-body">
          <div className="term-line"><span>$</span> whoami</div>
          <div className={`term-title${title.length > 8 ? ' is-long' : ''}`}>{title}</div>
          <div className="term-line"><span>$</span> cat role.txt</div>
          <div className="term-role">{role}</div>
          <div className="term-line"><span>$</span> ./stack --top</div>
          <div className="term-skills">{topSkills}</div>
          <div className="term-line term-line--last">
            <span>$</span> <i className="term-cursor" />
          </div>
        </div>
      </div>
    );
  }

  if (theme === 'editorial') {
    return (
      <div className="poster poster--editorial" aria-hidden="true">
        <div className="edit-masthead">
          <span>PROFILE</span>
          <span className="edit-mark">✦</span>
          <span>VOL. 01</span>
        </div>
        <div className="edit-kicker">A GitHub README by {name}</div>
        <div className={`edit-title${title.length > 9 ? ' is-long' : ''}`}>{title}</div>
        <div className="edit-rule"><i /></div>
        <div className="edit-role">{role}</div>
        <div className="edit-quote">“{bio}”</div>
        <div className="edit-foot">
          <span>@{handle}</span>
          <span>{skills.slice(0, 3).join(' · ')}</span>
        </div>
      </div>
    );
  }

  if (theme === 'botanical') {
    return (
      <div className="poster poster--botanical" aria-hidden="true">
        <div className="bot-sun" />
        <Sprig side="left" />
        <Sprig side="right" />
        <div className="bot-content">
          <div className="bot-kicker">A LITTLE GARDEN OF WORK</div>
          <div className={`bot-title${title.length > 8 ? ' is-long' : ''}`}>{title}</div>
          <div className="bot-role">{role}</div>
          <div className="bot-flower">✿</div>
          <div className="bot-rule" />
          <div className="bot-note">{bio}</div>
        </div>
        <div className="bot-foot">
          <span>@{handle}</span>
          <span>FIELD NOTES</span>
        </div>
      </div>
    );
  }

  const system = SYSTEM_BY_ID[theme];
  if (system) {
    const svg = generateThemeBanner(theme, profile);
    return (
      <div
        className="poster poster--system"
        style={{ background: system.pack.bg }}
        aria-hidden="true"
      >
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
          alt=""
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="poster poster--neon" aria-hidden="true">
      <div className="arc-stars" />
      <div className="arc-sun" />
      <div className="arc-grid" />
      <div className="arc-marquee">
        <span>PLAYER ONE</span>
        <span>★</span>
        <span>@{handle}</span>
      </div>
      <div className="arc-content">
        <div className={`arc-title${title.length > 7 ? ' is-long' : ''}`} data-text={title}>{title}</div>
        <div className="arc-role">{role}</div>
        <div className="arc-chips">
          <span className="arc-chip arc-chip--solid">PRESS START</span>
          <span className="arc-chip arc-chip--line">6 WORLDS</span>
        </div>
      </div>
      <div className="arc-foot">
        <span>NEON ARCADE</span>
        <span>INSERT COIN</span>
      </div>
    </div>
  );
}

/** Memoized so gallery search and filter changes do not redraw every poster SVG. */
export const ThemePoster = memo(ThemePosterBase);

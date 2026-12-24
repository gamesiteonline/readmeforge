import { useDeferredValue, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Search, X, Star } from 'lucide-react';
import type { Profile, ThemeId } from '../lib/types';
import { THEMES } from '../lib/themes/meta';
import { FAMILY_LABELS, FAMILY_ORDER, SYSTEM_BY_ID } from '../lib/themes/system';
import { SectionHeading } from './SectionHeading';
import { ThemePoster } from './ThemePoster';

interface ThemeGalleryProps {
  profile: Profile;
  theme: ThemeId;
  onSelect: (theme: ThemeId) => void;
  favorites:string[]; onToggleFavorite:(id:ThemeId)=>void;
}

function familyOf(themeId: ThemeId): string {
  return SYSTEM_BY_ID[themeId]?.family ?? 'classic';
}

export function ThemeGallery({ profile, theme, onSelect, favorites,onToggleFavorite }: ThemeGalleryProps) {
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState('all');
  const [onlyFavorites,setOnlyFavorites]=useState(false);
  const [limit,setLimit]=useState(18);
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
    return THEMES.map((item, index) => ({ item, index })).filter(({ item }) => {
      if(onlyFavorites&&!favorites.includes(item.id))return false;
      const itemFamily = familyOf(item.id);
      if (family !== 'all' && itemFamily !== family) return false;
      if (!q) return true;
      return `${item.name} ${item.tag} ${item.blurb} ${FAMILY_LABELS[itemFamily] ?? itemFamily}`
        .toLowerCase()
        .includes(q);
    });
  }, [deferredQuery, family,onlyFavorites,favorites]);

  const clearFilters = () => {
    setQuery('');
    setFamily('all');setOnlyFavorites(false);setLimit(18);
  };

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
          lead="Every theme combines a layout family with a palette and type pack, so the structure changes too. Each cover is real hosted artwork used in the copy-ready README. Personalized kits add editable profile details."
        />

        <div className="gallery__toolbar">
          <div className="gallery__toolbar-row">
            <label className="gallery__search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, mood or family..."
                aria-label="Search themes"
              />
              {query ? (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={14} aria-hidden="true" />
                </button>
              ) : null}
            </label>
            <p className="gallery__count" role="status">
              Showing {Math.min(filtered.length,limit)} of {filtered.length} matching themes
            </p>
          </div>

          <button className={'gallery__filter'+(onlyFavorites?' is-active':'')} aria-pressed={onlyFavorites} onClick={()=>{setOnlyFavorites(!onlyFavorites);setLimit(18)}}><Star size={15} fill={onlyFavorites?'currentColor':'none'}/> Favorites ({favorites.length})</button>
          <div className="gallery__filters" role="group" aria-label="Filter themes by family">
            <button
              type="button"
              className={`gallery__filter${family === 'all' ? ' is-active' : ''}`}
              onClick={() => setFamily('all')}
              aria-pressed={family === 'all'}
            >
              All <span>{THEMES.length}</span>
            </button>
            {families.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={`gallery__filter${family === entry.id ? ' is-active' : ''}`}
                onClick={() => setFamily(entry.id)}
                aria-pressed={family === entry.id}
              >
                {entry.label} <span>{entry.count}</span>
              </button>
            ))}
          </div>
        </div>

        {filtered.length ? (
          <div className="gallery__grid">
            {filtered.slice(0,limit).map(({ item, index }) => {
              const active = theme === item.id;
              const itemFamily = familyOf(item.id);
              return (
                <div className="theme-card-shell" key={item.id}>
                <button
                  type="button"
                  className={`theme-card${active ? ' is-active' : ''}`}
                  onClick={() => onSelect(item.id)}
                  aria-pressed={active}
                  aria-label={`Use the ${item.name} theme. ${item.blurb}`}
                >
                  <div className="theme-card__preview">
                    <ThemePoster theme={item.id} profile={profile} />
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
                    <span className="theme-card__family">
                      {FAMILY_LABELS[itemFamily] ?? itemFamily}
                    </span>
                    <span className="theme-card__edition">{item.tag}</span><p>{item.blurb}</p>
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
                <button className="theme-card__favorite" aria-label={favorites.includes(item.id)?'Unfavorite '+item.name:'Favorite '+item.name} aria-pressed={favorites.includes(item.id)} onClick={()=>onToggleFavorite(item.id)}><Star size={17} fill={favorites.includes(item.id)?'currentColor':'none'}/></button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="gallery__empty">
            <p>No themes match “{query}”. Try another word or family.</p>
            <button type="button" className="btn btn--ghost" onClick={clearFilters}>
              Show all {THEMES.length} themes
            </button>
          </div>
        )}
      {filtered.length>limit&&<div className="gallery__more"><button className="btn btn--ghost" onClick={()=>setLimit(n=>n+18)}>Load more themes <ArrowRight size={15}/></button></div>}
      </div>
    </section>
  );
}

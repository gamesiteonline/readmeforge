import {memo,useMemo} from 'react';
import {generateThemeBanner} from '../lib/svgAssets';
import type {Profile,ThemeId} from '../lib/types';
export const ThemePoster=memo(function ThemePoster({theme,profile}:{theme:ThemeId;profile:Profile}){
 const svg=useMemo(()=>generateThemeBanner(theme,profile),[theme,profile]);
 const url=useMemo(()=> 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),[svg]);
 return <div className="poster poster--system"><img src={url} alt="" loading="lazy" decoding="async" /></div>;
});

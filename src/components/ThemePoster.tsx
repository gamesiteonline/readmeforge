import {memo,useMemo} from 'react';
import {generateHostedThemeAssets} from '../lib/svgAssets';
import type {Profile,ThemeId} from '../lib/types';
export const ThemePoster=memo(function ThemePoster({theme}:{theme:ThemeId;profile:Profile}){
 const svg=useMemo(()=>generateHostedThemeAssets(theme)[0]?.svg??'',[theme]);
 const url=useMemo(()=> 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),[svg]);
 return <div className="poster poster--system"><img src={url} alt="" loading="lazy" decoding="async" /></div>;
});

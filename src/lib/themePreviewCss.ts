import type { SystemThemeSpec } from './themes/system';

const PREVIEW_FONTS: Record<SystemThemeSpec['pack']['font'], string> = {
  sans: "Arial, Helvetica, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "'Courier New', Courier, monospace",
  display: "Impact, 'Arial Black', sans-serif",
};

function familyCss(spec: SystemThemeSpec, bg: string, panel: string, ink: string, accent: string, accent2: string, muted: string, border: string): string {
  switch (spec.family) {
    case 'blueprint':
      return `body{background-color:${bg};background-image:linear-gradient(${border}40 1px,transparent 1px),linear-gradient(90deg,${border}40 1px,transparent 1px);background-size:40px 40px;color:${ink};font-family:${PREVIEW_FONTS[spec.pack.font]};font-size:14px;line-height:1.7}
#readme-root{max-width:920px;margin:0 auto;padding:28px 26px 48px}
#readme-root h1{font-size:clamp(32px,5vw,52px);letter-spacing:.04em;text-transform:uppercase;border-bottom:2px solid ${accent};padding-bottom:12px}
#readme-root h2{font-family:${PREVIEW_FONTS.serif};font-size:15px;letter-spacing:.16em;color:${accent};border-bottom:1px dashed ${border};padding-bottom:8px;margin:38px 0 14px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent}}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent2}}
#readme-root img{border:1px solid ${border};border-radius:2px}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:12.5px}
#readme-root th,#readme-root td{border:1px solid ${border};padding:9px 11px;text-align:left;vertical-align:top}
#readme-root th{background:${panel};color:${accent};text-transform:uppercase;letter-spacing:.08em;font-size:11px}
#readme-root blockquote{margin:18px 0;padding:10px 16px;border-left:3px solid ${accent};background:${panel}}
@media(max-width:640px){#readme-root{padding:20px 14px 36px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'pixel':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.mono};font-size:13.5px;line-height:1.75}
#readme-root{max-width:940px;margin:0 auto;padding:26px 24px 48px}
#readme-root h1{font-size:clamp(32px,5.2vw,54px);text-transform:uppercase;letter-spacing:.02em;color:${accent};text-shadow:3px 3px 0 ${panel}}
#readme-root h2{font-size:18px;text-transform:uppercase;letter-spacing:.08em;color:${accent2};border-bottom:4px solid ${ink};padding:4px 0 8px;margin:36px 0 14px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent}}
#readme-root code{color:${accent};background:${panel};padding:2px 6px;border:1px solid ${border}}
#readme-root img{border:4px solid ${ink};border-radius:0;image-rendering:pixelated}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:12.5px;background:${panel}}
#readme-root th,#readme-root td{border:2px solid ${ink};padding:8px 10px;text-align:left}
#readme-root th{background:${accent};color:${bg};text-transform:uppercase;letter-spacing:.06em}
#readme-root blockquote{margin:18px 0;padding:12px 16px;border:2px dashed ${accent2};background:${panel}}
@media(max-width:640px){#readme-root{padding:18px 12px 34px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'noir':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:17px;line-height:1.75}
#readme-root{max-width:900px;margin:0 auto;padding:30px 28px 50px;border-left:1px solid ${border};border-right:1px solid ${border}}
#readme-root h1{text-align:center;text-transform:uppercase;letter-spacing:.1em;font-size:clamp(34px,5.6vw,58px);margin-bottom:8px}
#readme-root h2{text-align:center;text-transform:uppercase;letter-spacing:.16em;font-size:16px;border-top:1px solid ${ink};border-bottom:1px solid ${ink};padding:12px 0;margin:40px 0 18px}
#readme-root p{margin:0 0 14px;text-align:center}
#readme-root a{color:${accent};text-decoration:underline}
#readme-root img{border:2px solid ${ink};border-radius:0;filter:grayscale(1) contrast(1.05);${spec.pack.dark ? '' : ''}}
#readme-root table{width:100%;border-collapse:collapse;margin:18px 0 24px;font-family:${PREVIEW_FONTS.sans};font-size:12.5px}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:10px 12px;text-align:left;vertical-align:top}
#readme-root th{text-transform:uppercase;letter-spacing:.12em;font-size:10.5px;color:${accent}}
#readme-root blockquote{margin:20px auto 26px;max-width:720px;border:0;text-align:center;font-size:clamp(19px,2.6vw,25px);font-style:italic}
#readme-root code{font-family:${PREVIEW_FONTS.mono}}
@media(max-width:640px){#readme-root{padding:20px 14px 36px;border:0}#readme-root table{display:block;overflow-x:auto}}`;
    case 'solar':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.75}
#readme-root{max-width:920px;margin:0 auto;padding:28px 26px 50px}
#readme-root h1{text-align:center;font-size:clamp(36px,5.8vw,62px);letter-spacing:-.03em;line-height:1.05;margin-bottom:12px}
#readme-root h2{text-align:center;text-transform:uppercase;letter-spacing:.12em;font-size:17px;color:${accent};border-bottom:2px solid ${border};padding-bottom:10px;margin:40px 0 16px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent};font-weight:700}
#readme-root img{border-radius:22px;border:1px solid ${border};box-shadow:0 18px 40px -30px ${ink}66}
#readme-root table{width:100%;border-collapse:separate;border-spacing:0;margin:16px 0 24px;background:${panel};border:1px solid ${border};border-radius:18px;overflow:hidden;font-size:13px}
#readme-root th,#readme-root td{padding:11px 14px;border-bottom:1px solid ${border};text-align:left;vertical-align:top}
#readme-root th{background:${accent}22;text-transform:uppercase;letter-spacing:.08em;font-size:10.5px;color:${accent}}
#readme-root tr:last-child td{border-bottom:0}
#readme-root blockquote{margin:18px auto;max-width:720px;padding:14px 20px;border-left:4px solid ${accent};background:${panel};border-radius:0 14px 14px 0}
#readme-root code{font-family:${PREVIEW_FONTS.mono};background:${panel};padding:2px 6px;border-radius:6px}
@media(max-width:640px){#readme-root{padding:20px 14px 36px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'neubrutal':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.display};font-weight:700;font-size:16px;line-height:1.6}
#readme-root{max-width:950px;margin:0 auto;padding:30px 26px 54px}
#readme-root h1{font-size:clamp(40px,7vw,78px);line-height:.95;letter-spacing:-.02em;text-transform:uppercase;margin-bottom:14px}
#readme-root h2{display:inline-block;font-size:clamp(20px,3vw,30px);text-transform:uppercase;background:${accent};color:${ink};border:5px solid ${ink};border-radius:12px;padding:7px 16px;margin:40px 0 16px;box-shadow:7px 7px 0 ${ink}}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${ink};background:${accent2};padding:0 .2em;text-decoration:underline}
#readme-root img{border:6px solid ${ink};border-radius:24px;box-shadow:10px 10px 0 ${ink};background:${panel}}
#readme-root table{width:100%;border-collapse:separate;border-spacing:0;margin:16px 0 24px;background:${panel};border:5px solid ${ink};border-radius:16px;overflow:hidden;box-shadow:8px 8px 0 ${ink};font-size:13px;font-family:${PREVIEW_FONTS.sans}}
#readme-root th,#readme-root td{padding:11px 14px;border-bottom:3px solid ${ink};text-align:left;vertical-align:top}
#readme-root th{background:${accent2};text-transform:uppercase;letter-spacing:.06em;font-size:11px}
#readme-root tr:last-child td{border-bottom:0}
#readme-root blockquote{margin:20px 0;padding:16px 20px;background:${panel};border:5px solid ${ink};border-radius:16px;box-shadow:8px 8px 0 ${ink};font-size:18px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};background:${bg};padding:2px 6px;border:2px solid ${ink};border-radius:6px}
@media(max-width:640px){#readme-root{padding:20px 14px 38px}#readme-root table{display:block;overflow-x:auto}#readme-root img{box-shadow:6px 6px 0 ${ink}}}`;
    case 'split':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.7;background-image:linear-gradient(90deg,${panel} 0 38%,transparent 38%)}
#readme-root{max-width:940px;margin:0 auto;padding:30px 26px 50px}
#readme-root h1{font-size:clamp(36px,5.8vw,62px);line-height:1;letter-spacing:-.04em;border-left:8px solid ${accent};padding-left:16px}
#readme-root h2{font-size:15px;text-transform:uppercase;letter-spacing:.16em;color:${accent};border-bottom:2px solid ${border};padding-bottom:8px;margin:36px 0 14px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent2};font-weight:700}
#readme-root img{border:1px solid ${border};border-radius:4px}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:13px}
#readme-root th,#readme-root td{border:1px solid ${border};padding:10px 12px;text-align:left;vertical-align:top}
#readme-root th{background:${panel};color:${accent};text-transform:uppercase;letter-spacing:.08em;font-size:10.5px}
#readme-root blockquote{margin:18px 0;padding:8px 16px;border-left:4px solid ${accent2};color:${muted}}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent}}
@media(max-width:640px){body{background-image:none}#readme-root{padding:20px 14px 36px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'timeline':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.75}
#readme-root{max-width:920px;margin:0 auto;padding:28px 26px 50px 58px;border-left:3px solid ${border};margin-left:18px}
#readme-root h1{font-size:clamp(36px,5.8vw,60px);letter-spacing:-.04em;line-height:1.02}
#readme-root h2{position:relative;font-size:clamp(19px,2.8vw,26px);letter-spacing:-.02em;margin:42px 0 14px}
#readme-root h2:before{content:'';position:absolute;left:-61px;top:8px;width:14px;height:14px;border-radius:50%;background:${accent};border:4px solid ${bg}}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent};font-weight:700}
#readme-root img{border:1px solid ${border};border-radius:16px}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:13px;background:${panel};border-radius:14px;overflow:hidden}
#readme-root th,#readme-root td{padding:10px 12px;border-bottom:1px solid ${border};text-align:left;vertical-align:top}
#readme-root th{background:${panel};color:${accent};text-transform:uppercase;letter-spacing:.08em;font-size:10.5px}
#readme-root tr:last-child td{border-bottom:0}
#readme-root blockquote{margin:18px 0;padding:10px 16px;border-left:3px solid ${accent2};background:${panel};border-radius:0 12px 12px 0}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent}}
@media(max-width:640px){#readme-root{padding:20px 14px 36px 40px;margin-left:8px}#readme-root h2:before{left:-43px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'mosaic':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.7}
#readme-root{max-width:960px;margin:0 auto;padding:28px 24px 50px}
#readme-root h1{font-size:clamp(36px,5.8vw,62px);letter-spacing:-.04em;line-height:1.03}
#readme-root h2{font-size:clamp(19px,2.8vw,27px);letter-spacing:-.03em;color:${accent};margin:40px 0 14px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent};font-weight:700}
#readme-root img{border-radius:20px;border:1px solid ${border}}
#readme-root table{width:100%;border-collapse:separate;border-spacing:8px;margin:10px 0 18px;font-size:13px}
#readme-root th,#readme-root td{background:${panel};border:1px solid ${border};border-radius:14px;padding:12px 14px;text-align:left;vertical-align:top}
#readme-root th{background:${accent}22;color:${accent};text-transform:uppercase;letter-spacing:.08em;font-size:10.5px}
#readme-root blockquote{margin:18px 0;padding:14px 18px;background:${panel};border:1px solid ${border};border-radius:16px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent}}
@media(max-width:640px){#readme-root{padding:20px 14px 36px}#readme-root table{display:block;overflow-x:auto;border-spacing:0}#readme-root th,#readme-root td{border-radius:0}}`;
    case 'zine':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.display};font-weight:700;font-size:16px;line-height:1.55}
#readme-root{max-width:920px;margin:0 auto;padding:28px 22px 50px;border:5px solid ${ink};margin-top:18px;margin-bottom:18px}
#readme-root h1{font-size:clamp(42px,7.4vw,82px);line-height:.9;letter-spacing:-.02em;text-transform:uppercase;margin-bottom:12px}
#readme-root h2{display:inline-block;font-size:clamp(18px,2.7vw,28px);text-transform:uppercase;background:${accent};color:${bg};padding:3px 12px;margin:38px 0 14px;transform:rotate(-1.5deg)}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent};text-decoration:underline;text-decoration-thickness:3px}
#readme-root img{border:4px solid ${ink};border-radius:0;box-shadow:8px 8px 0 ${accent2}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-family:${PREVIEW_FONTS.mono};font-size:12.5px}
#readme-root th,#readme-root td{border:2px solid ${ink};padding:9px 11px;text-align:left;vertical-align:top}
#readme-root th{background:${accent2};color:${bg};text-transform:uppercase;letter-spacing:.06em}
#readme-root blockquote{margin:18px 0;padding:12px 16px;border:3px solid ${ink};background:${panel};font-family:${PREVIEW_FONTS.mono};font-size:14px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};background:${accent2};color:${bg};padding:2px 6px}
@media(max-width:640px){#readme-root{padding:18px 12px 34px;border-width:3px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'minimal':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:17px;line-height:1.8}
#readme-root{max-width:760px;margin:0 auto;padding:34px 26px 56px}
#readme-root h1{font-size:clamp(36px,5.4vw,58px);font-weight:400;letter-spacing:-.03em;line-height:1.05;margin-bottom:12px}
#readme-root h2{font-size:15px;font-family:${PREVIEW_FONTS.sans};font-weight:700;text-transform:uppercase;letter-spacing:.14em;color:${accent};margin:42px 0 12px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent};text-decoration:underline;text-underline-offset:3px}
#readme-root img{border-radius:0;border-bottom:1px solid ${border}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-family:${PREVIEW_FONTS.sans};font-size:13px}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:9px 4px;text-align:left;vertical-align:top}
#readme-root th{text-transform:uppercase;letter-spacing:.1em;font-size:10px;color:${muted}}
#readme-root blockquote{margin:18px 0;padding:0 0 0 16px;border-left:2px solid ${accent};color:${muted}}
#readme-root code{font-family:${PREVIEW_FONTS.mono};font-size:.88em}
@media(max-width:640px){#readme-root{padding:24px 16px 40px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'resume':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.65}
#readme-root{max-width:880px;margin:0 auto;padding:34px 30px 54px;background:${panel};border-left:8px solid ${accent};box-shadow:0 20px 50px -42px ${ink}66;margin-top:26px;margin-bottom:26px}
#readme-root h1{font-size:clamp(32px,5vw,50px);letter-spacing:-.03em;line-height:1.05;margin-bottom:8px}
#readme-root h2{font-size:13px;text-transform:uppercase;letter-spacing:.16em;color:${accent};border-bottom:2px solid ${border};padding-bottom:6px;margin:34px 0 12px}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent};font-weight:700}
#readme-root img{border:1px solid ${border};border-radius:8px}
#readme-root table{width:100%;border-collapse:collapse;margin:12px 0 20px;font-size:13px}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:9px 10px;text-align:left;vertical-align:top}
#readme-root th{font-size:10.5px;text-transform:uppercase;letter-spacing:.1em;color:${muted};width:32%}
#readme-root blockquote{margin:16px 0;padding:8px 0 8px 16px;border-left:3px solid ${accent2};color:${ink};font-size:16px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent2}}
@media(max-width:640px){#readme-root{padding:22px 16px 38px;border-left-width:5px;margin-top:12px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'dashboard':
      return `body{background:${bg};background-image:radial-gradient(${border}66 1px,transparent 1px);background-size:24px 24px;color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:14.5px;line-height:1.65}
#readme-root{max-width:980px;margin:0 auto;padding:26px 24px 50px}
#readme-root h1{font-size:clamp(30px,4.8vw,48px);letter-spacing:-.04em;line-height:1.05;margin-bottom:10px}
#readme-root h2{font-family:${PREVIEW_FONTS.mono};font-size:13px;text-transform:uppercase;letter-spacing:.14em;color:${accent};border-left:4px solid ${accent};padding:2px 0 2px 10px;margin:34px 0 12px}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent2};font-weight:700}
#readme-root img{background:${panel};border:1px solid ${border};border-radius:14px}
#readme-root table{width:100%;border-collapse:separate;border-spacing:0;margin:14px 0 22px;background:${panel};border:1px solid ${border};border-radius:12px;overflow:hidden;font-size:13px}
#readme-root th,#readme-root td{padding:10px 12px;border-bottom:1px solid ${border};text-align:left;vertical-align:top}
#readme-root th{background:${accent}18;font-family:${PREVIEW_FONTS.mono};font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:${accent}}
#readme-root tr:last-child td{border-bottom:0}
#readme-root blockquote{margin:16px 0;padding:12px 16px;border:1px solid ${border};border-left:4px solid ${accent2};background:${panel};border-radius:10px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent};background:${panel};padding:2px 6px;border-radius:5px}
@media(max-width:640px){#readme-root{padding:18px 14px 36px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'magazine':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:16.5px;line-height:1.78}
#readme-root{max-width:920px;margin:0 auto;padding:32px 30px 56px}
#readme-root h1{text-align:center;font-size:clamp(40px,7vw,74px);font-weight:400;letter-spacing:-.04em;line-height:.98;margin-bottom:10px}
#readme-root h2{text-align:center;font-family:${PREVIEW_FONTS.sans};font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.18em;color:${accent};margin:42px 0 16px}
#readme-root h2:after{content:'';display:block;width:44px;height:2px;background:${accent};margin:8px auto 0}
#readme-root h3{font-family:${PREVIEW_FONTS.sans};font-size:15px;text-transform:uppercase;letter-spacing:.08em;color:${ink};margin:26px 0 8px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent};font-weight:700;text-decoration:underline}
#readme-root img{border:1px solid ${border};border-radius:4px;padding:6px;background:${panel}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 24px;font-family:${PREVIEW_FONTS.sans};font-size:12.5px}
#readme-root th,#readme-root td{border-top:1px solid ${border};border-bottom:1px solid ${border};padding:10px 8px;text-align:left;vertical-align:top}
#readme-root th{text-transform:uppercase;letter-spacing:.1em;font-size:10px;color:${accent}}
#readme-root blockquote{margin:20px auto 24px;max-width:720px;border:0;text-align:center;font-size:clamp(19px,2.8vw,27px);line-height:1.4;font-style:italic;color:${ink}}
#readme-root blockquote:before{content:'“';color:${accent};font-size:1.4em}
#readme-root code{font-family:${PREVIEW_FONTS.mono};font-size:.86em}
@media(max-width:640px){#readme-root{padding:22px 16px 40px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'ticket':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.68}
#readme-root{max-width:900px;margin:24px auto;padding:28px 28px 48px;background:${panel};border:2px dashed ${accent};border-radius:20px}
#readme-root h1{font-size:clamp(32px,5.4vw,54px);text-transform:uppercase;letter-spacing:-.02em;line-height:1.02;margin-bottom:8px}
#readme-root h2{font-family:${PREVIEW_FONTS.mono};font-size:12.5px;text-transform:uppercase;letter-spacing:.16em;color:${accent};border-top:2px dashed ${border};padding-top:10px;margin:34px 0 12px}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent};font-weight:700}
#readme-root img{border:1px solid ${border};border-radius:16px;background:${bg}}
#readme-root table{width:100%;border-collapse:separate;border-spacing:0;margin:14px 0 22px;border:2px dashed ${border};border-radius:14px;overflow:hidden;font-size:13px}
#readme-root th,#readme-root td{padding:10px 12px;border-bottom:1px dashed ${border};text-align:left;vertical-align:top}
#readme-root th{font-family:${PREVIEW_FONTS.mono};font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:${accent}}
#readme-root tr:last-child td{border-bottom:0}
#readme-root blockquote{margin:16px 0;padding:12px 16px;border-left:4px solid ${accent2};background:${bg};border-radius:0 12px 12px 0}
#readme-root code{font-family:${PREVIEW_FONTS.mono};background:${bg};border:1px dashed ${border};border-radius:6px;padding:2px 7px}
@media(max-width:640px){#readme-root{margin:12px;padding:20px 14px 36px;border-radius:16px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'atlas':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:16px;line-height:1.75}
#readme-root{max-width:920px;margin:0 auto;padding:32px 28px 54px}
#readme-root h1{font-size:clamp(34px,5.4vw,56px);letter-spacing:-.03em;line-height:1.04;margin-bottom:8px}
#readme-root h2{font-family:${PREVIEW_FONTS.sans};font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.16em;color:${accent};border-top:2px solid ${ink};border-bottom:1px solid ${border};padding:8px 0;margin:36px 0 12px}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent};text-decoration:underline;text-underline-offset:3px}
#readme-root img{border:1px solid ${border};border-radius:6px;background:${panel}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:13px;background:${panel}}
#readme-root th,#readme-root td{border:1px solid ${border};padding:9px 11px;text-align:left;vertical-align:top}
#readme-root th{background:${accent}18;font-family:${PREVIEW_FONTS.mono};font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:${accent}}
#readme-root blockquote{margin:18px 0;padding:10px 16px;border-left:3px solid ${accent2};background:${panel};font-style:italic}
#readme-root code{font-family:${PREVIEW_FONTS.mono};font-size:.88em}
@media(max-width:640px){#readme-root{padding:22px 15px 38px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'newspaper':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:16px;line-height:1.68}
#readme-root{max-width:980px;margin:0 auto;padding:28px 26px 52px;background:${panel};border:1px solid ${border};margin-top:20px;margin-bottom:20px}
#readme-root h1{text-align:center;text-transform:uppercase;font-size:clamp(38px,7vw,76px);letter-spacing:-.02em;line-height:.95;margin-bottom:8px}
#readme-root h2{font-size:clamp(18px,2.6vw,25px);text-transform:uppercase;letter-spacing:.04em;border-top:3px double ${ink};border-bottom:1px solid ${ink};padding:7px 0;margin:36px 0 14px}
#readme-root p{margin:0 0 12px}
#readme-root a{color:${accent2};text-decoration:underline}
#readme-root img{border:1px solid ${ink};border-radius:0;filter:contrast(1.03)}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:13px}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:9px 10px;text-align:left;vertical-align:top}
#readme-root th{font-family:${PREVIEW_FONTS.sans};font-size:10px;text-transform:uppercase;letter-spacing:.1em;border-bottom:2px solid ${ink};color:${ink}}
#readme-root blockquote{margin:18px 0;padding:10px 16px;border-left:3px solid ${accent2};font-style:italic;font-size:17px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};font-size:.86em}
@media(max-width:640px){#readme-root{padding:20px 14px 36px;margin:10px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'signal':
      return `body{background:${bg};background-image:linear-gradient(${border}22 1px,transparent 1px);background-size:100% 32px;color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.68}
#readme-root{max-width:940px;margin:0 auto;padding:28px 26px 52px}
#readme-root h1{font-size:clamp(34px,5.6vw,58px);letter-spacing:-.04em;line-height:1.02;margin-bottom:10px}
#readme-root h2{font-family:${PREVIEW_FONTS.mono};font-size:13px;text-transform:uppercase;letter-spacing:.16em;color:${accent};border-bottom:2px solid ${border};padding-bottom:6px;margin:36px 0 12px}
#readme-root h2:before{content:'▸ ';color:${accent2}}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent};font-weight:700}
#readme-root img{border:1px solid ${border};border-radius:8px;background:${panel}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;background:${panel};border:1px solid ${border};font-size:13px}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:10px 12px;text-align:left;vertical-align:top}
#readme-root th{font-family:${PREVIEW_FONTS.mono};font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:${accent}}
#readme-root blockquote{margin:16px 0;padding:12px 16px;border:1px solid ${border};border-left:4px solid ${accent2};background:${panel};font-family:${PREVIEW_FONTS.mono};font-size:13px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent2}}
@media(max-width:640px){#readme-root{padding:18px 14px 36px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'arcana':
      return `body{background:${bg};background-image:radial-gradient(${accent}22 1px,transparent 1px),radial-gradient(${accent2}18 1px,transparent 1px);background-size:52px 52px,52px 52px;background-position:0 0,26px 26px;color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:16px;line-height:1.72}
#readme-root{max-width:880px;margin:0 auto;padding:34px 28px 58px;border:1px solid ${accent}44;border-radius:28px;background:linear-gradient(${panel}cc,${panel}99);margin-top:26px;margin-bottom:26px}
#readme-root h1{text-align:center;font-size:clamp(36px,6vw,60px);font-weight:400;letter-spacing:.04em;line-height:1.05;margin-bottom:10px}
#readme-root h2{text-align:center;font-family:${PREVIEW_FONTS.sans};font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.2em;color:${accent};margin:36px 0 14px}
#readme-root h2:before{content:'✦ ';color:${accent2}}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent2};font-weight:700}
#readme-root img{border:2px solid ${accent}66;border-radius:18px;box-shadow:0 18px 40px -26px ${accent}}
#readme-root table{width:100%;border-collapse:separate;border-spacing:0 6px;margin:12px 0 22px;font-size:13px}
#readme-root th,#readme-root td{background:${bg};border-top:1px solid ${accent}44;border-bottom:1px solid ${accent}44;padding:10px 12px;text-align:left;vertical-align:top}
#readme-root th{font-family:${PREVIEW_FONTS.sans};font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:${accent}}
#readme-root blockquote{margin:18px auto;max-width:700px;padding:0;border:0;text-align:center;font-style:italic;font-size:clamp(18px,2.6vw,24px);color:${ink}}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent2}}
@media(max-width:640px){#readme-root{padding:22px 16px 40px;margin:12px;border-radius:20px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'lab':
      return `body{background:${bg};background-image:linear-gradient(${border}55 1px,transparent 1px),linear-gradient(90deg,${border}55 1px,transparent 1px);background-size:28px 28px;color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:14.5px;line-height:1.68}
#readme-root{max-width:960px;margin:0 auto;padding:28px 26px 52px}
#readme-root h1{font-family:${PREVIEW_FONTS.mono};font-size:clamp(30px,5vw,50px);letter-spacing:-.04em;line-height:1.05;border-bottom:3px solid ${accent};padding-bottom:10px}
#readme-root h2{font-family:${PREVIEW_FONTS.mono};font-size:13px;text-transform:uppercase;letter-spacing:.14em;color:${accent};margin:34px 0 12px}
#readme-root h2:before{content:'LAB / ';color:${accent2}}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent2};font-weight:700}
#readme-root img{background:${panel};border:2px solid ${ink};border-radius:4px}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;background:${panel};border:2px solid ${ink};font-size:13px}
#readme-root th,#readme-root td{border:1px solid ${border};padding:9px 11px;text-align:left;vertical-align:top}
#readme-root th{background:${accent}22;font-family:${PREVIEW_FONTS.mono};font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:${ink}}
#readme-root blockquote{margin:16px 0;padding:12px 16px;border-left:5px solid ${accent2};background:${panel};font-family:${PREVIEW_FONTS.mono};font-size:13px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};background:${panel};border:1px solid ${border};padding:2px 6px}
@media(max-width:640px){#readme-root{padding:18px 14px 36px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'recipe':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.68}
#readme-root{max-width:900px;margin:24px auto;padding:30px 28px 52px;background:${panel};border:2px solid ${border};border-top:10px solid ${accent};border-radius:8px 8px 24px 24px;box-shadow:0 20px 50px -40px ${ink}88}
#readme-root h1{font-size:clamp(34px,5.6vw,56px);letter-spacing:-.03em;line-height:1.02;margin-bottom:8px}
#readme-root h2{display:inline-block;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.14em;color:${bg};background:${accent};border-radius:4px;padding:5px 10px;margin:32px 0 12px}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent};font-weight:700}
#readme-root img{border:1px solid ${border};border-radius:16px;background:${bg}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:13.5px}
#readme-root th,#readme-root td{border-bottom:1px dashed ${border};padding:10px 8px;text-align:left;vertical-align:top}
#readme-root th{font-size:10.5px;text-transform:uppercase;letter-spacing:.1em;color:${accent2};border-bottom:2px solid ${accent2}}
#readme-root blockquote{margin:16px 0;padding:12px 16px;border-left:5px solid ${accent2};background:${bg};border-radius:0 12px 12px 0;font-style:italic}
#readme-root code{font-family:${PREVIEW_FONTS.mono};background:${bg};border:1px dashed ${border};border-radius:5px;padding:2px 6px}
@media(max-width:640px){#readme-root{margin:12px;padding:20px 15px 38px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'dojo':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:16.5px;line-height:1.78}
#readme-root{max-width:880px;margin:0 auto;padding:36px 30px 58px}
#readme-root h1{text-align:center;text-transform:uppercase;font-size:clamp(38px,6.4vw,66px);letter-spacing:.08em;line-height:1.02;margin-bottom:8px}
#readme-root h2{font-size:15px;text-transform:uppercase;letter-spacing:.16em;color:${accent};border-bottom:2px solid ${ink};padding-bottom:7px;margin:38px 0 14px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent};font-weight:700;text-decoration:underline}
#readme-root img{border:2px solid ${ink};border-radius:0;background:${panel}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-family:${PREVIEW_FONTS.sans};font-size:13px}
#readme-root th,#readme-root td{border-top:1px solid ${border};border-bottom:1px solid ${border};padding:10px 10px;text-align:left;vertical-align:top}
#readme-root th{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:${accent2};border-bottom:2px solid ${ink}}
#readme-root blockquote{margin:20px auto;max-width:720px;border:0;text-align:center;font-style:italic;font-size:clamp(18px,2.5vw,23px)}
#readme-root code{font-family:${PREVIEW_FONTS.mono};font-size:.86em}
@media(max-width:640px){#readme-root{padding:22px 16px 40px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'harbor':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.7}
#readme-root{max-width:920px;margin:0 auto;padding:30px 28px 54px;background:linear-gradient(${panel}cc,${panel}88);border-bottom:6px solid ${accent}}
#readme-root h1{font-size:clamp(34px,5.6vw,56px);letter-spacing:-.03em;line-height:1.03;margin-bottom:10px}
#readme-root h2{font-size:clamp(18px,2.6vw,24px);letter-spacing:.01em;color:${accent};border-left:6px solid ${accent2};padding-left:12px;margin:34px 0 14px}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent2};font-weight:700}
#readme-root img{border:2px solid ${border};border-radius:14px;background:${panel}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:13px;background:${panel};border-top:3px solid ${accent};border-bottom:3px solid ${accent}}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:10px 12px;text-align:left;vertical-align:top}
#readme-root th{font-family:${PREVIEW_FONTS.mono};font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:${accent}}
#readme-root blockquote{margin:16px 0;padding:12px 16px;border-left:4px solid ${accent2};background:${bg};font-family:${PREVIEW_FONTS.mono};font-size:13px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent}}
@media(max-width:640px){#readme-root{padding:20px 14px 38px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'exhibit':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:16px;line-height:1.76}
#readme-root{max-width:920px;margin:0 auto;padding:44px 34px 64px}
#readme-root h1{font-size:clamp(36px,5.8vw,62px);font-weight:400;letter-spacing:-.03em;line-height:1.03;margin-bottom:12px}
#readme-root h2{font-family:${PREVIEW_FONTS.mono};font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.2em;color:${muted};border-top:1px solid ${ink};padding-top:10px;margin:40px 0 14px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${ink};font-weight:700;text-decoration:underline;text-underline-offset:4px}
#readme-root img{border:12px solid ${panel};box-shadow:0 24px 50px -34px ${ink}aa;border-radius:2px;background:${panel}}
#readme-root table{width:100%;border-collapse:collapse;margin:16px 0 26px;font-family:${PREVIEW_FONTS.sans};font-size:12.5px}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:10px 8px;text-align:left;vertical-align:top}
#readme-root th{font-family:${PREVIEW_FONTS.mono};font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:${muted};border-bottom:1px solid ${ink}}
#readme-root blockquote{margin:24px 0;padding:0;border:0;font-size:clamp(19px,2.8vw,26px);line-height:1.42;font-style:italic;color:${ink}}
#readme-root code{font-family:${PREVIEW_FONTS.mono};font-size:.86em}
@media(max-width:640px){#readme-root{padding:26px 16px 42px}#readme-root img{border-width:6px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'playbill':
      return `body{background:${bg};background-image:radial-gradient(80% 50% at 50% 0,${accent}22,transparent 70%);color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:16px;line-height:1.72}
#readme-root{max-width:900px;margin:26px auto;padding:32px 30px 54px;background:${panel};border:2px solid ${ink};box-shadow:0 24px 60px -40px ${ink}99}
#readme-root h1{text-align:center;text-transform:uppercase;font-size:clamp(38px,6.6vw,68px);letter-spacing:.04em;line-height:1;margin-bottom:10px}
#readme-root h2{text-align:center;font-size:14px;text-transform:uppercase;letter-spacing:.18em;color:${accent};border-top:3px double ${ink};border-bottom:1px solid ${ink};padding:9px 0;margin:36px 0 15px}
#readme-root p{margin:0 0 14px}
#readme-root a{color:${accent};font-weight:700;text-decoration:underline}
#readme-root img{border:1px solid ${border};padding:6px;background:${bg};box-shadow:0 16px 36px -28px ${ink}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 24px;font-family:${PREVIEW_FONTS.sans};font-size:12.5px}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:10px 10px;text-align:left;vertical-align:top}
#readme-root th{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:${accent2};border-bottom:2px solid ${ink}}
#readme-root blockquote{margin:22px auto;max-width:680px;border:0;text-align:center;font-style:italic;font-size:clamp(18px,2.5vw,23px)}
#readme-root code{font-family:${PREVIEW_FONTS.mono};font-size:.86em}
@media(max-width:640px){#readme-root{margin:10px;padding:22px 15px 40px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'training':
      return `body{background:${bg};background-image:linear-gradient(${border}33 1px,transparent 1px);background-size:100% 44px;color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.68}
#readme-root{max-width:940px;margin:0 auto;padding:28px 26px 52px}
#readme-root h1{font-size:clamp(34px,5.6vw,58px);text-transform:uppercase;letter-spacing:-.03em;line-height:.98;margin-bottom:10px}
#readme-root h2{font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:.14em;color:${ink};border-left:8px solid ${accent};padding:4px 0 4px 12px;margin:34px 0 12px}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent};font-weight:700}
#readme-root img{border:2px solid ${border};border-radius:12px;background:${panel}}
#readme-root table{width:100%;border-collapse:separate;border-spacing:0;margin:14px 0 22px;background:${panel};border:2px solid ${border};border-radius:12px;overflow:hidden;font-size:13px}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:10px 12px;text-align:left;vertical-align:top}
#readme-root th{font-family:${PREVIEW_FONTS.mono};font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:${accent}}
#readme-root tr:last-child td{border-bottom:0}
#readme-root blockquote{margin:16px 0;padding:12px 16px;border-left:5px solid ${accent2};background:${panel};border-radius:0 10px 10px 0}
#readme-root code{font-family:${PREVIEW_FONTS.mono};color:${accent}}
@media(max-width:640px){#readme-root{padding:18px 14px 36px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'library':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.serif};font-size:16px;line-height:1.76}
#readme-root{max-width:900px;margin:22px auto;padding:34px 30px 56px;background:${panel};border:1px solid ${border};box-shadow:0 20px 50px -38px ${ink}99}
#readme-root h1{font-size:clamp(34px,5.6vw,56px);letter-spacing:-.03em;line-height:1.04;margin-bottom:8px}
#readme-root h2{font-family:${PREVIEW_FONTS.mono};font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.16em;color:${accent};border-bottom:1px solid ${ink};padding-bottom:5px;margin:34px 0 12px}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent2};font-weight:700;text-decoration:underline}
#readme-root img{border:1px solid ${border};border-radius:2px;background:${bg}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:13px;border-top:2px solid ${ink};border-bottom:2px solid ${ink}}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:9px 10px;text-align:left;vertical-align:top}
#readme-root th{font-family:${PREVIEW_FONTS.mono};font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:${accent}}
#readme-root blockquote{margin:16px 0;padding:10px 16px;border-left:3px solid ${accent2};color:${ink};font-style:italic}
#readme-root code{font-family:${PREVIEW_FONTS.mono};font-size:.86em;background:${bg};padding:2px 5px}
@media(max-width:640px){#readme-root{margin:10px;padding:22px 15px 40px}#readme-root table{display:block;overflow-x:auto}}`;
    case 'arena':
      return `body{background:${bg};color:${ink};font-family:${PREVIEW_FONTS.sans};font-size:15px;line-height:1.68}
#readme-root{max-width:960px;margin:0 auto;padding:26px 24px 52px}
#readme-root h1{text-transform:uppercase;font-style:italic;font-size:clamp(36px,6vw,62px);letter-spacing:-.03em;line-height:.98;margin-bottom:10px}
#readme-root h2{display:inline-block;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.12em;color:${bg};background:${accent};border:2px solid ${ink};border-radius:6px;padding:6px 12px;margin:34px 0 12px}
#readme-root p{margin:0 0 13px}
#readme-root a{color:${accent};font-weight:700}
#readme-root img{border:3px solid ${ink};border-radius:10px;background:${panel}}
#readme-root table{width:100%;border-collapse:collapse;margin:14px 0 22px;font-size:13px;background:${panel};border:2px solid ${ink}}
#readme-root th,#readme-root td{border-bottom:1px solid ${border};padding:10px 12px;text-align:left;vertical-align:top}
#readme-root th{background:${accent2};color:${ink};font-family:${PREVIEW_FONTS.mono};font-size:10px;letter-spacing:.1em;text-transform:uppercase}
#readme-root blockquote{margin:16px 0;padding:12px 16px;border:2px solid ${ink};border-left:8px solid ${accent2};background:${panel};border-radius:8px}
#readme-root code{font-family:${PREVIEW_FONTS.mono};background:${panel};border:1px solid ${border};border-radius:5px;padding:2px 6px}
@media(max-width:640px){#readme-root{padding:18px 14px 36px}#readme-root table{display:block;overflow-x:auto}}`;
  }
}

export function getSystemPreviewCss(spec: SystemThemeSpec): string {
  const p = spec.pack;
  return `*,*::before,*::after{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}body{margin:0;min-height:100vh;overflow-x:hidden}#readme-root{min-width:0}img{max-width:100%;height:auto}a{overflow-wrap:anywhere}${familyCss(spec, p.bg, p.panel, p.ink, p.accent, p.accent2, p.muted, p.border)}`;
}

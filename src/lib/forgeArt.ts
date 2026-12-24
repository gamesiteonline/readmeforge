import { BLUEPRINTS, PALETTES, type Blueprint, type Palette, type Block } from './forgePresets';
import type { ThemeAsset } from './svgAssets';
import { escapeHtml, collapse } from './format';
import type { ProfileView } from './view';
export const FORGE_BASE='https://gamesiteonline.github.io/readmeforge/art/v3/';
export const LOCAL_BASE='./assets/readme/';
const xml=(v:unknown)=>escapeHtml(String(v??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,'�'));
const short=(s:unknown,n:number)=>Array.from(collapse(s)).length>n?Array.from(collapse(s)).slice(0,n-1).join('')+'…':collapse(s);
function marks(shape:string,p:Palette,w:number,h:number):string {
 const a=p.accent,b=p.accent2,i=p.ink,q=p.panel;
 const line=(x:number,y:number,x2:number,y2:number,col=a,sw=2)=>`<path d="M${x} ${y}L${x2} ${y2}" stroke="${col}" stroke-width="${sw}" fill="none"/>`;
 const rect=(x:number,y:number,width:number,height:number,fill:string,stroke='none',r=0)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
 switch(shape){
 case 'pixel':return Array.from({length:24},(_,n)=>rect(w-300+(n%6)*38,30+Math.floor(n/6)*38,32,32,n%5===0?b:n%3===0?a:q)).join('')+rect(20,h-22,w-40,8,a);
 case 'terminal':return rect(15,14,w-30,h-28,'none',a,8)+[a,b,i].map((c,n)=>`<circle cx="${35+n*19}" cy="35" r="5" fill="${c}"/>`).join('')+line(20,52,w-20,52)+Array.from({length:7},(_,n)=>line(w-190,75+n*17,w-28,75+n*17,q,8)).join('');
 case 'editorial':return rect(22,18,w-44,5,a)+rect(22,h-22,w-44,5,a)+rect(w-252,38,215,h-76,q)+line(w-267,36,w-267,h-36,a,1)+line(27,76,w-285,76,i,1);
 case 'brutal':return rect(22,24,w-38,h-37,b,i)+rect(13,13,w-40,h-40,p.bg,i)+rect(w-240,25,185,h-65,q,i)+Array.from({length:8},(_,n)=>line(w-220+n*24,36,w-220+n*24,h-54,i,3)).join('');
 case 'dashboard':return rect(w-284,20,257,92,q,a,12)+rect(w-284,122,120,h-146,q,b,10)+rect(w-153,122,126,h-146,q,a,10)+`<path d="M${w-258} 90 l28 -12 24 8 35 -29 28 10 40 -30" stroke="${a}" stroke-width="4" fill="none"/>`;
 case 'gallery':return rect(w-315,24,280,h-48,q,a,4)+rect(w-300,38,118,h-76,b)+rect(w-170,38,120,(h-88)/2,a)+rect(w-170,50+(h-88)/2,120,(h-88)/2,p.bg);
 case 'wave':case 'waving':case 'ribbon':return `<path d="M0 ${h} Q${w*.35} ${h*.58} ${w*.65} ${h*.9} T${w} ${h*.5} V${h}Z" fill="${a}" opacity=".36"/><path d="M${w*.65} 0 Q${w*.86} ${h*.72} ${w} ${h*.33}V0Z" fill="${b}" opacity=".52"/>`;
 case 'egg':return `<ellipse cx="${w-140}" cy="${h/2}" rx="112" ry="${h*.43}" fill="${a}" opacity=".5"/><ellipse cx="${w-145}" cy="${h/2}" rx="76" ry="${h*.31}" fill="${b}" opacity=".7"/>`;
 case 'shark':return `<path d="M${w-290} ${h}L${w-110} 10 ${w} ${h}Z" fill="${b}" opacity=".75"/>`;
 case 'slice':return `<path d="M${w-310} 0H${w-50}L${w-190} ${h}H${w-450}Z" fill="${b}" opacity=".42"/>`;
 case 'rect':return rect(15,15,w-30,h-30,'none',a)+rect(w-260,32,222,h-64,b);
 case 'soft':case 'rounded':return rect(w-305,20,270,h-40,q,a,shape==='soft'?60:18);
 case 'cylinder':return `<path d="M${w-260} 50Q${w-145} -5 ${w-30} 50V${h-50}Q${w-145} ${h+5} ${w-260} ${h-50}Z" fill="${q}" stroke="${a}" stroke-width="3"/><ellipse cx="${w-145}" cy="50" rx="115" ry="30" fill="${b}"/>`;
 case 'venom':return `<path d="M${w-330} 0Q${w-105} ${h*.15} ${w-220} ${h*.75}T${w} ${h}V0Z" fill="${b}" opacity=".6"/>`;
 case 'speech':return rect(w-280,20,240,h-65,q,a,22)+`<path d="M${w-140} ${h-45}l50 34v-34Z" fill="${a}"/>`;
 case 'transparent':return line(28,h-18,w-28,h-18,a,3);
 case 'blur':return `<defs><filter id="rfblur"><feGaussianBlur stdDeviation="30"/></filter></defs><circle cx="${w-155}" cy="${h/2}" r="65" fill="${b}" filter="url(#rfblur)"/>`;
 case 'pulse':return `<path d="M${w-300} ${h/2}h55l35 -45 25 86 35 -65 30 29h67" fill="none" stroke="${a}" stroke-width="7"/>`;
 case 'checkered':return Array.from({length:24},(_,n)=>rect(w-280+n%6*40,16+Math.floor(n/6)*40,39,39,(n+Math.floor(n/6))%2?a:q)).join('');
 case 'circuit':return Array.from({length:6},(_,n)=>`<path d="M${w-267+n*18} ${26+n*30}h65l26 -17h51" stroke="${n%2?a:b}" stroke-width="3" fill="none"/><circle cx="${w-125+n*18}" cy="${9+n*30}" r="5" fill="${n%2?a:b}"/>`).join('');
 case 'film':return rect(18,17,w-36,h-34,'none',a,4)+Array.from({length:12},(_,n)=>rect(32+n*(w-64)/12,25,24,12,a, 'none',2)+rect(32+n*(w-64)/12,h-37,24,12,a,'none',2)).join('')+rect(w-246,50,195,h-100,q);
 case 'medallion':return `<circle cx="${w-160}" cy="${h/2}" r="${h*.36}" fill="${q}" stroke="${a}" stroke-width="4"/><circle cx="${w-160}" cy="${h/2}" r="${h*.28}" fill="none" stroke="${b}" stroke-width="2" stroke-dasharray="4 7"/><path d="M${w-160} ${h*.26}l20 45 48 9-38 30 8 45-38-22-38 22 8-45-38-30 48-9Z" fill="${a}" opacity=".85"/>`;
 case 'blueprint':return Array.from({length:Math.floor(w/32)},(_,n)=>line(n*32,0,n*32,h,q,1)).join('')+Array.from({length:Math.floor(h/32)},(_,n)=>line(0,n*32,w,n*32,q,1)).join('')+rect(w-258,32,212,h-64,'none',a)+line(w-258,32,w-46,h-32,b)+line(w-258,h-32,w-46,32,b);
 case 'folio':return line(22,23,w-22,23,a,3)+line(22,h-23,w-22,h-23,a,3)+rect(w-242,38,205,h-76,q)+line(w-220,70,w-70,70,a)+line(w-220,92,w-105,92,b)+line(w-220,114,w-85,114,a);
 case 'ticket':return rect(16,16,w-32,h-32,'none',a,15)+`<path d="M${w-220} 16V${h-16}" stroke="${a}" stroke-dasharray="6 8" stroke-width="2"/>`+Array.from({length:13},(_,n)=>rect(w-195+n*12,52,(n%3+1)*3,h-104,n%2?a:b)).join('');
 case 'comic':return rect(w-254,21,218,h-42,q,i)+`<path d="M${w-254} 22l218 ${h-42}M${w-36} 22l-218 ${h-42}" stroke="${b}" stroke-width="9"/><path d="M${w-155} 65l17 34 45-11-20 34 34 24-43 4-12 37-21-32-40 7 14-31-34-25 43-4Z" fill="${a}" stroke="${i}" stroke-width="3"/>`;
 case 'orbit':return [43,70,99].map((r,n)=>`<ellipse cx="${w-155}" cy="${h/2}" rx="${r}" ry="${r*.66}" transform="rotate(-25 ${w-155} ${h/2})" fill="none" stroke="${n%2?a:b}" stroke-width="2"/>`).join('')+`<circle cx="${w-155}" cy="${h/2}" r="29" fill="${a}"/><circle cx="${w-85}" cy="${h*.26}" r="8" fill="${b}"/>`;
 case 'leaf':return Array.from({length:5},(_,n)=>`<ellipse cx="${w-130+(n%2?-35:35)}" cy="${30+n*39}" rx="53" ry="17" transform="rotate(${n%2?40:-40} ${w-130+(n%2?-35:35)} ${30+n*39})" fill="${n%2?a:b}" opacity=".75"/>`).join('')+line(w-130,15,w-130,h-18,a,4);
 default:return line(25,30,w-25,30,a,4)+line(25,h-30,w-25,h-30,a,4)+rect(w-120,60,64,h-120,a);
 }
}
export function artFile(name:string,svg:string,title:string):ThemeAsset{return {filename:name,svg,title};}
function svg(w:number,h:number,bg:string,content:string,title:string){return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${xml(title)}</title><rect width="${w}" height="${h}" rx="12" fill="${bg}"/>${content}</svg>`;}
const txt=(x:number,y:number,size:number,fill:string,s:unknown,weight=600,font='Arial, Helvetica, sans-serif')=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}">${xml(s)}</text>`;
export function hostedCover(b:Blueprint,p:Palette):ThemeAsset {
 const name=`cover-${b.id}-${p.id}.svg`;
 return artFile(name,svg(840,180,p.bg,marks(b.shape,p,840,180)+txt(38,65,15,p.ink,'README DESIGN ENGINE / '+b.category.toUpperCase(),700,'monospace')+txt(38,114,32,p.ink,short(b.name.toUpperCase(),28),800)+txt(38,143,14,p.ink,'✦  '+short(p.name,38),400),b.name+' design artwork'),b.name+' cover');
}
export function customCover(b:Blueprint,p:Palette,v:ProfileView,shape:string,header:string,subtitle:string,animate:boolean,height=220,design:{align:'left'|'center';font:'sans'|'serif'|'mono';size:number;gradient?:boolean;motion?:'pulse'|'fade'|'slide'|'twinkle'}={align:'left',font:'sans',size:40}):ThemeAsset {
 const w=840,h=Math.min(340,Math.max(150,height));const f=design.font==='mono'?'monospace':design.font==='serif'?'Georgia, serif':'Arial, sans-serif';const size=Math.min(58,Math.max(24,design.size));const x=design.align==='center'?420:42;const title=short(header||v.heroTitle,Math.floor(520/(size*.56)));const sub=short(subtitle||v.role,57);
 const t=(yy:number,sz:number,s:unknown,weight:number)=>`<text x="${x}" y="${yy}" text-anchor="${design.align==='center'?'middle':'start'}" font-size="${sz}" font-weight="${weight}" font-family="${f}" fill="${p.ink}">${xml(s)}</text>`;
 const motion=design.motion==='slide'?'<animate attributeName="cx" values="42;74;42" dur="3s" repeatCount="indefinite"/>':design.motion==='twinkle'?'<animate attributeName="r" values="4;9;4" dur="2s" repeatCount="indefinite"/>':design.motion==='fade'?'<animate attributeName="opacity" values="1;0;1" dur="4s" repeatCount="indefinite"/>':'<animate attributeName="opacity" values="1;.2;1" dur="2.4s" repeatCount="indefinite"/>';const gradient=design.gradient?`<defs><linearGradient id="rfgradient"><stop offset="0%" stop-color="${p.bg}"/><stop offset="100%" stop-color="${p.panel}"/></linearGradient></defs><rect width="${w}" height="${h}" rx="12" fill="url(#rfgradient)"/>`:'';const content=gradient+marks(shape||b.shape,p,w,h)+t(h*.29,14,b.name.toUpperCase(),700)+t(h*.56,size,title,800)+t(h*.72,17,sub,400)+(animate?`<circle cx="42" cy="${h-25}" r="6" fill="${p.accent2}">${motion}</circle>`:'');
 return artFile('forge-cover.svg',svg(w,h,p.bg,content,title+' — '+sub),'Personalized cover');
}
export function themedPalette(p:Palette,dark:boolean):Palette {
 if(p.dark===dark)return p;
 return {...p,dark,bg:dark?'#151b22':'#ffffff',panel:dark?'#29323c':'#eef2f5',ink:dark?'#f1f5f9':'#17212d',accent:dark?'#b8e7f1':'#285c8b',accent2:dark?'#f4c782':'#8a5425'};
}
export function infoCard(block:Block,p:Palette,title:string,lines:string[],shape='line'):ThemeAsset {
 const w=840,rows=lines.slice(0,block.style==='tiles'?8:6);
 const baseTitle=txt(26,41,23,p.ink,short(title,48),800)+`<rect x="26" y="54" width="100" height="5" fill="${p.accent}"/>`;
 let h:number,content:string;
 if(block.style==='tiles'){
  h=82+Math.ceil(rows.length/2)*92;
  content=baseTitle+rows.map((s,n)=>{const x=22+(n%2)*400,y=70+Math.floor(n/2)*92;const label=short(s,38);
   return `<rect x="${x}" y="${y}" width="386" height="82" rx="${shape==='brutal'||shape==='pixel'?0:9}" fill="${p.panel}" stroke="${p.accent}" stroke-width="${shape==='brutal'?3:1}"/><rect x="${x+12}" y="${y+13}" width="35" height="35" rx="5" fill="${p.accent2}"/>`+txt(x+55,y+30,16,p.ink,label,700)+txt(x+55,y+55,12,p.ink,short(Array.from(s).slice(38).join(''),45),400)+txt(x+22,y+37,14,p.ink,String(n+1).padStart(2,'0'),700,'monospace');
  }).join('');
 }else if(block.style==='art'){
  h=155+rows.length*39;content=marks(shape,p,w,h)+txt(42,74,28,p.ink,short(title,32),800)+rows.map((s,n)=>txt(42,115+n*39,17,p.ink,short(s,48),500)).join('');
 }else{
  h=88+rows.length*43;
  content=baseTitle+rows.map((s,n)=>`<rect x="20" y="${70+n*43}" width="800" height="36" rx="${shape==='brutal'?0:5}" fill="${p.panel}" stroke="${shape==='brutal'?p.ink:'none'}" stroke-width="2"/>`+txt(36,94+n*43,17,p.ink,short(s,83),500)).join('');
 }
 return artFile(`forge-${block.id}.svg`,svg(w,h,p.bg,content,title),title);
}
export function identityBoard(p:Palette,v:ProfileView,dark:boolean):ThemeAsset {
 const pal=themedPalette(p,dark),w=840,h=285;
 const body=txt(35,46,15,pal.ink,'PROFILE / '+short(v.githubUsername||'identity',30),700,'monospace')+txt(35,103,36,pal.ink,short(v.displayName,31),800)+txt(35,132,18,pal.ink,short(v.role||v.title,52),500)+txt(35,177,15,pal.ink,short(v.bio,72),400)+`<rect x="30" y="200" width="780" height="64" rx="8" fill="${pal.panel}"/>`+txt(46,225,13,pal.ink,'STACK',700)+txt(46,247,16,pal.ink,short(v.skills.slice(0,8).join(' · '),78),500);
 return artFile(`forge-board-${dark?'dark':'light'}.svg`,svg(w,h,pal.bg,body,v.displayName+' profile summary'),v.displayName+' profile summary');
}
export function badgeAsset(label:string,slug:string,p:Palette):ThemeAsset{
 const id=Array.from(label).map(x=>x.codePointAt(0)!.toString(16)).join('-').slice(0,140),w=Math.max(105,Math.min(340,45+label.length*10));return artFile(`badge-${id}.svg`,svg(w,34,p.panel,`<rect width="5" height="34" fill="${p.accent}"/>`+txt(15,22,14,p.ink,short(label,29),700),slug||label),label);
}
export function allHostedCovers():ThemeAsset[]{return BLUEPRINTS.flatMap(b=>PALETTES.map(p=>hostedCover(b,p)))}

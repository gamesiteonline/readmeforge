import DOMPurify from 'dompurify';
import { marked } from 'marked';
import type { ThemeId } from './types';
import { FORGE_BASE } from './forgeArt';
import { KIT_ART_BASE, HOSTED_ART_BASE } from './svgAssets';

const ALLOWED_TAGS = [
  'a',
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'picture',
  'source',
  'img',
  'table',
  'thead',
  'tbody',
  'tbody',
  'tr',
  'th',
  'td',
  'strong',
  'em',
  'code',
  'pre',
  'br',
  'hr',
  'blockquote',
  'ul',
  'ol',
  'li',
  'sub',
  'sup',
  'kbd',
  'details',
  'summary',
  'div',
  'span',
];

const ALLOWED_ATTR = [
  'href',
  'src',
  'srcset',
  'media',
  'alt',
  'width',
  'height',
  'loading',
  'align',
  'target',
  'rel',
  'title',
  'colspan',
  'rowspan',
];

const FORBID_TAGS = ['style', 'script', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'link', 'meta', 'base'];
const FORBID_ATTR = ['style', 'class', 'id'];

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeHref(value: string): boolean {
  return isHttpUrl(value) || /^mailto:/i.test(value);
}

let hooksInstalled = false;

function installHooks(): void {
  if (hooksInstalled) return;
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    const element = node as Element;

    if (element.tagName === 'A') {
      const href = element.getAttribute('href');
      if (href && !isSafeHref(href)) {
        element.removeAttribute('href');
      }
      element.setAttribute('target', '_blank');
      element.setAttribute('rel', 'noopener noreferrer nofollow');
    }

    if (element.tagName === 'IMG') {
      const src = element.getAttribute('src');
      if (!src || (!isHttpUrl(src) && !/^\.\/assets\/readme\/[a-z0-9-]+\.svg$/.test(src))) {
        element.removeAttribute('src');
      }
      if (!(element.getAttribute('alt') ?? '').trim()) {
        element.setAttribute('alt', 'README image');
      }
      element.setAttribute('loading', 'lazy');
    }

    if (element.tagName === 'SOURCE') {
      const srcset = element.getAttribute('srcset');
      if (!srcset || !(/^(?:https?:\/\/[^\s,]+|\.\/assets\/readme\/[a-z0-9-]+\.svg)$/i.test(srcset.trim()))) {
        element.removeAttribute('srcset');
      }
    }
  });
  hooksInstalled = true;
}

/** Markdown -> sanitized HTML for the sandboxed preview frame. */
export function renderPreviewHtml(markdown: string): string {
  installHooks();
  const raw = marked.parse(markdown, {
    gfm: true,
    breaks: false,
    async: false,
  }) as string;

  return DOMPurify.sanitize(raw, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    FORBID_TAGS,
    FORBID_ATTR,
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    ALLOW_UNKNOWN_PROTOCOLS: false,
    KEEP_CONTENT: true,
  }) as string;
}

/** Write a fresh theme stylesheet and rendered README into the preview iframe. */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function applyPreviewDocument(
  doc: Document,
  theme: ThemeId,
  markdown: string,
  assets: Array<{ filename: string; svg: string }> = [],
  dark = true,
): void {
  if (!doc.head || !doc.body) return;

  let style = doc.getElementById('rf-preview-style') as HTMLStyleElement | null;
  if (!style) {
    style = doc.createElement('style');
    style.id = 'rf-preview-style';
    doc.head.appendChild(style);
  }
  const colors = dark ? {bg:'#0d1117',ink:'#e6edf3',line:'#30363d',sub:'#161b22',muted:'#8b949e',link:'#58a6ff'} : {bg:'#ffffff',ink:'#1f2328',line:'#d0d7de',sub:'#f6f8fa',muted:'#59636e',link:'#0969da'};
  // GitHub-style approximation, independent of the selected theme.
  style.textContent = `
  *{box-sizing:border-box}html{color-scheme:${dark?'dark':'light'}}body{margin:0;background:${colors.bg};color:${colors.ink};font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5}
  #readme-root{max-width:950px;margin:0 auto;padding:24px;overflow-wrap:break-word}img{max-width:100%;height:auto}a{color:${colors.link}}h1,h2{border-bottom:1px solid ${colors.line};padding-bottom:.3em;margin:24px 0 16px}h1{font-size:2em}h2{font-size:1.5em}p{margin:0 0 16px}
  table{border-collapse:collapse;display:block;max-width:100%;overflow:auto}td,th{padding:6px 13px;border:1px solid ${colors.line}}tr:nth-child(2n){background:${colors.sub}}blockquote{margin:0 0 16px;border-left:4px solid ${colors.line};padding:0 16px;color:${colors.muted}}pre,code{background:${colors.sub};border-radius:6px}pre{padding:16px;overflow:auto}code{padding:2px 4px}hr{height:1px;border:0;background:${colors.line}}@media(max-width:500px){#readme-root{padding:12px;font-size:14px}}
  `;
  doc.documentElement.dataset.theme = theme;
  const root = doc.getElementById('readme-root');
  if (root) {
    let html = renderPreviewHtml(markdown);
    // Show the real generated SVG files in the preview. The README keeps the raw GitHub URLs.
    for (const asset of assets) {
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(asset.svg)}`;
      html = html.replace(
        new RegExp(`(src|srcset)="(?:${escapeRegExp(KIT_ART_BASE)}|${escapeRegExp(HOSTED_ART_BASE)}|${escapeRegExp(FORGE_BASE)})${escapeRegExp(asset.filename)}"`, 'g'),
        (_full,attribute:string)=>`${attribute}="${dataUrl}"`,
      );
    }
    root.innerHTML = html;
    for(const picture of Array.from(root.querySelectorAll('picture'))) {
      const source=picture.querySelector('source[media*="dark"]');
      const img=picture.querySelector('img');
      if(img && source && dark){const src=source.getAttribute('srcset');if(src)img.setAttribute('src',src);}
      picture.querySelectorAll('source').forEach(el=>el.remove());
    }
  }
}

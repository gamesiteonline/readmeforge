import DOMPurify from 'dompurify';
import { marked } from 'marked';
import type { ThemeId } from './types';
import { getPreviewCss } from './previewCss';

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
      if (!src || !isHttpUrl(src)) {
        element.removeAttribute('src');
      }
      if (!(element.getAttribute('alt') ?? '').trim()) {
        element.setAttribute('alt', 'README image');
      }
      element.setAttribute('loading', 'lazy');
    }

    if (element.tagName === 'SOURCE') {
      const srcset = element.getAttribute('srcset');
      if (!srcset || !/^https?:\/\//i.test(srcset.trim())) {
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
export function applyPreviewDocument(
  doc: Document,
  theme: ThemeId,
  markdown: string,
): void {
  if (!doc.head || !doc.body) return;

  let style = doc.getElementById('rf-preview-style') as HTMLStyleElement | null;
  if (!style) {
    style = doc.createElement('style');
    style.id = 'rf-preview-style';
    doc.head.appendChild(style);
  }
  style.textContent = getPreviewCss(theme);

  doc.documentElement.dataset.theme = theme;
  const root = doc.getElementById('readme-root');
  if (root) {
    root.innerHTML = renderPreviewHtml(markdown);
  }
}

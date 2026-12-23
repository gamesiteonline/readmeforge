# ReadmeForge

ReadmeForge is a public, single-page GitHub profile README builder. Pick a complete theme, edit your story, watch the README update live, then copy or download a GitHub-safe `README.md`. No login. No backend. Everything runs in the browser.

**Live site:** [https://gamesiteonline.github.io/readmeforge/](https://gamesiteonline.github.io/readmeforge/)

Fahad Mohamed's profile is loaded as the starting example. The default Cosmic Void theme reproduces his live profile at [gamesiteonline/gamesiteonline](https://github.com/gamesiteonline/gamesiteonline).

## Run locally

Needs Node.js 20.19+ (or 22.12+) and npm. Tested on Node 24.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local Vite server on port 3000. |
| `npm run build` | Type-check and build the static site into `dist/`. |
| `npm run preview` | Serve the built site on port 3000. |
| `npm test` | Run the unit tests for Markdown safety and preview rendering. |

## What is in the app

- **Editor:** display name, GitHub username, big title line, role, bio, email, website, GitHub URL, optional X and LinkedIn URLs, skills, projects (name, description, link, optional progress), Now / Next / Open to lines, closing line, and the Game Site Online section.
- **Six themes:** Cosmic Void, Brutalist, Terminal, Editorial, Botanical, and Neon Arcade. Each changes the full layout, type, and mood, not only the colors.
- **Live preview:** updates as you type. A Markdown tab shows the raw file.
- **Actions:** Copy README.md, Download .md, and Load Fahad's example.
- **No storage:** the profile lives in page state only. Nothing is uploaded or tracked.
- **No fake content:** there are no invented users, testimonials, or stats. GitHub stats come from live cards for the username you enter.

## Main files

```text
src/App.tsx                     App state, copy, download, theme selection
src/components/Editor.tsx       Editor fields, skill chips, project cards
src/components/PreviewPane.tsx  Sandboxed live preview, Markdown tab, actions
src/components/ThemeGallery.tsx Gallery cards and theme selection
src/components/ThemePoster.tsx  CSS theme posters for the hero and gallery
src/components/Hero.tsx         Landing hero
src/data/fahad.ts               Default example data and reset helper
src/lib/markdown.ts             generateReadme(theme, profile)
src/lib/themes/                 One generator per theme, plus shared endpoints
src/lib/format.ts               Escaping, URLs, badges, images, progress bars
src/lib/preview.ts              Marked + DOMPurify preview renderer
src/lib/previewCss.ts           Fonts and preview styles for all six themes
src/lib/markdown.test.ts        Markdown safety and output tests
src/lib/preview.test.ts         Sanitizer and preview tests
src/styles/site.css             Site layout, motion, responsive rules
src/styles/posters.css          Theme poster artwork
.github/workflows/deploy.yml    Build and deploy to GitHub Pages
README.md                       This file
```

## GitHub-safe output

Every theme writes Markdown that renders on github.com:

- No `<style>`, `<script>`, `class`, `style`, event handlers, CSS, or JavaScript.
- Only GitHub-friendly Markdown and simple HTML (`p`, `h1`-`h3`, tables, `picture`, `img`, links, `code`).
- Every HTML `<img>` has non-empty alt text and `loading="lazy"`.
- Links use only `http:`, `https:`, or `mailto:`.
- User text is escaped before it reaches the Markdown.
- Unknown skills become shields.io text badges instead of broken icons.

The preview renders the same Markdown with `marked` and DOMPurify into a sandboxed inline iframe. The iframe has no script permission. The parent page writes the sanitized HTML and theme CSS into it.

Generated READMEs load images from third-party services: `capsule-render.vercel.app`, `readme-typing-svg.demolab.com`, `skillicons.dev`, `img.shields.io`, GitHub readme stats, streak stats, and activity graph hosts. Cosmic Void also uses Fahad's own `hero-dark.svg` and `hero-light.svg` from his repository. If one of these services is down, that image will not show.

## Deploy

ReadmeForge is live at **[https://gamesiteonline.github.io/readmeforge/](https://gamesiteonline.github.io/readmeforge/)**, hosted with GitHub Pages from [gamesiteonline/readmeforge](https://github.com/gamesiteonline/readmeforge).

The site is a static build. `vite.config.ts` sets `base: '/readmeforge/'` so assets load from the project subpath. On every push to `main`, `.github/workflows/deploy.yml` installs dependencies, runs the tests, builds `dist/`, and deploys it with `actions/upload-pages-artifact` and `actions/deploy-pages`. Pages uses the GitHub Actions source. The workflow needs `pages: write` and `id-token: write` permissions.

To deploy the same way to another repository, change `base` in `vite.config.ts` to `/<repo>/`, push to `main`, and set **Settings → Pages → Source** to **GitHub Actions**. You can also run `npm run build` and upload `dist/` to any static host. No server, database, or environment variables are needed, and there are no client-side routes, so no rewrite rules are needed.

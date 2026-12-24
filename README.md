# ReadmeForge Studio 2.0

ReadmeForge is a public, single-page GitHub profile README builder. Pick a complete theme, edit your story, watch the README update live, then copy or download a GitHub-safe `README.md`. No login. No backend. Everything runs in the browser.

**Live site:** [https://gamesiteonline.github.io/readmeforge/](https://gamesiteonline.github.io/readmeforge/)

Fahad Mohamed's profile is loaded as the starting example. Cosmic Void stays the default theme and reproduces his live profile at [gamesiteonline/gamesiteonline](https://github.com/gamesiteonline/gamesiteonline).

## What is in the app

- **Editor:** display name, GitHub username, big title line, role, bio, email, website, GitHub URL, optional X and LinkedIn URLs, skills, projects (name, description, link, optional progress), Now / Next / Open to lines, closing line, Game Site Online section, and the SVG asset base URL.
- **100 refreshed themes:** 6 hand-built classic themes (Cosmic Void, Brutalist, Terminal, Editorial, Botanical, Neon Arcade) plus 94 layout themes built from 27 layout families and 94 palette/type packs.
- **Layout families:** Blueprint, Pixel Quest, Film Noir, Solar, Neubrutalism, Split, Timeline, Mosaic, Zine, Minimal, Resume, Dashboard, Magazine, Ticket, Atlas, Newspaper, Signal, Arcana, Lab Notes, Recipe Card, Dojo, Harbor Log, Exhibit, Playbill, Training Log, Library Card, and Arena. Each family changes the document structure, headings, tables, and section order, not only the colors. Themes that share a family use different structural variants: work-first, profile-first, dossier, interview, programme, field log, column, broadcast schedule, card spread, experiment log, recipe method, training forms, catalogue card, match report, and more. Every family has two to four palettes/style packs.
- **Named themes include:** Blueprint, Blueprint Light, Pixel Quest, Pixel Dungeon, Pixel Sunset, Film Noir, Film Noir Sepia, Solar, Solar Grove, Neubrutalism, Neubrutalism Candy, Neubrutalism Mint, Split Slate, Split Paper, Split Plum, Milestone, Roadmap, Timeline Mono, Mosaic Indigo, Mosaic Clay, Mosaic Cream, Zine Riot, Zine Acid, Minimal Ink, Minimal Sage, Minimal Night, Resume, Resume Mono, Resume Slate, Resume Sage, Pulse, Pulse Slate, Pulse Amber, Pulse Mint, Cover Story, Cover Story Night, Cover Story Press, Cover Story Olive, Boarding Pass, Backstage Pass, Festival Pass, Day Pass, Field Atlas, Field Atlas Night, Field Atlas Ember, Field Atlas Moss, Broadsheet, Broadsheet Night, Broadsheet Wire, Broadsheet Sepia, Signal, Signal Tape, Signal Night, Signal Mint, Arcana, Arcana Rose, Arcana Bone, Arcana Night, Lab Notes, Lab Notes Dark, Lab Notes Mint, Lab Notes Amber, Recipe Card, Recipe Card Night, Recipe Card Herb, Recipe Card Chili, Dojo, Dojo Night, Dojo Ember, Dojo Jade, Harbor Log, Harbor Log Night, Harbor Log Dusk, Harbor Log Chart, Exhibit, Exhibit Night, Exhibit Sand, Exhibit Rose, Playbill, Playbill Night, Playbill Gold, Playbill Rose, Training Log, Training Log Lime, Training Log Coral, Training Log Night, Library Card, Library Card Night, Library Card Green, Library Card Blue, Matchday, Matchday Night, Matchday Sky, and Matchday Red.
- **Large-library picker:** search the theme dock by name, mood, or family, filter with the family menu, and use the gallery search plus family filters. The gallery renders posters lazily and memoizes cards for speed on desktop and mobile.
- **Live preview:** updates as you type; compare studio styling against a GitHub-style renderer and simulate phone-width preview. Markdown tab shows the raw file. Actual GitHub appearance and remote cards are controlled by GitHub and third parties.
- **Actions:** New blank, restore the sample, save/forget an on-device draft, import/export JSON, copy or download Markdown, download SVG artwork, and export a complete ZIP containing README.md, all required local assets and installation notes.
- **Local workspace:** the editor stays in memory by default. Save a draft explicitly in local storage, clear it whenever you wish, or import/export an editable JSON profile. Favorites remain on this browser. No account or app backend. Third-party image services receive the public username or badge parameters required to render their cards.
- **No fake content:** there are no invented users, testimonials, or stats. GitHub stats come from live cards for the username you enter.

## SVG image assets

CSS does not work in a GitHub README. Layout themes solve this with real SVG files that carry their visual style: thick borders, hard offset shadows, bold color blocks, rounded cards, blueprint grids, film frames, and more. The SVGs use system fonts only, so they render on github.com without web fonts.

Each classic theme now includes an original SVG cover. Each layout theme generates five newly redesigned SVG files:

```text
assets/readme/<theme>-banner.svg
assets/readme/<theme>-about.svg
assets/readme/<theme>-projects.svg
assets/readme/<theme>-stack.svg
assets/readme/<theme>-connect.svg
```

1. Pick a layout theme in the studio.
2. Click **SVG kit** in the preview panel. The downloaded zip contains the `assets/readme/` folder with all five SVG files.
3. Commit that folder to your profile repository (`<user>/<user>`) on branch `main`.
4. Alternatively, download the complete kit and upload README.md plus the whole assets/readme directory together. The README points to each file by raw GitHub URL. The default base URL is:

```text
https://raw.githubusercontent.com/<user>/<user>/main/assets/readme/
```

The base URL is editable in the editor under **README assets → SVG base URL**. The preview shows the generated SVGs immediately; on GitHub they load from the committed files.

Built-in image services are kept where they work: classic themes use `capsule-render`, `readme-typing-svg`, `skillicons.dev`, `img.shields.io`, and GitHub readme stats, streak, and activity cards. Layout themes use `img.shields.io`, GitHub stats and streak cards, and the generated SVG banner and section cards.

## GitHub-safe output

Every theme writes Markdown that renders on github.com:

- No `<style>`, `<script>`, `class`, `style`, event handlers, CSS, or JavaScript.
- Only GitHub-friendly Markdown and simple HTML (`p`, `h1`-`h3`, tables, `picture`, `img`, links, `code`).
- Every HTML `<img>` has non-empty alt text and `loading="lazy"`.
- Links use only `http:`, `https:`, or `mailto:`.
- User text is escaped before it reaches the Markdown and SVG files.
- Unknown skills become shields.io text badges instead of broken icons.

The preview renders the same Markdown with `marked` and DOMPurify into a sandboxed inline iframe. The iframe has no script permission. The parent page writes the sanitized HTML and theme CSS into it.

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
| `npm test` | Run tests for Markdown safety, SVG assets, zip output, and preview rendering across every theme. |

## Deploy

ReadmeForge is live at **[https://gamesiteonline.github.io/readmeforge/](https://gamesiteonline.github.io/readmeforge/)**, hosted with GitHub Pages from [gamesiteonline/readmeforge](https://github.com/gamesiteonline/readmeforge).

The site is a static build. `vite.config.ts` sets `base: '/readmeforge/'` so assets load from the project subpath. On every push to `main`, `.github/workflows/deploy.yml` installs dependencies, runs the tests, builds `dist/`, and deploys it with `actions/upload-pages-artifact` and `actions/deploy-pages`. Pages uses the GitHub Actions source. The workflow needs `pages: write` and `id-token: write` permissions.

To deploy to another repository, change `base` in `vite.config.ts` to `/<repo>/`, push to `main`, and set **Settings → Pages → Source** to **GitHub Actions**.

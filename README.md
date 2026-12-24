# ReadmeForge Studio 2.1

ReadmeForge is a public, single-page GitHub profile README builder. Pick a complete theme, edit your story, watch the README update live, then copy or download a GitHub-safe `README.md`. No login. No backend. Everything runs in the browser.

**Live site:** [https://gamesiteonline.github.io/readmeforge/](https://gamesiteonline.github.io/readmeforge/)

Fahad Mohamed's profile is loaded as the starting example. Cosmic Void stays the default theme, inspired by his live profile at [gamesiteonline/gamesiteonline](https://github.com/gamesiteonline/gamesiteonline).

## What is in the app

- **Editor:** display name, GitHub username, big title line, role, bio, email, website, GitHub URL, optional X and LinkedIn URLs, skills, projects (name, description, link, optional progress), Now / Next / Open to lines, closing line, Game Site Online section, and optional project links.
- **100 refreshed themes:** 6 hand-built classic themes (Cosmic Void, Brutalist, Terminal, Editorial, Botanical, Neon Arcade) plus 94 layout themes built from 27 layout families and 94 palette/type packs.
- **Layout families:** Blueprint, Pixel Quest, Film Noir, Solar, Neubrutalism, Split, Timeline, Mosaic, Zine, Minimal, Resume, Dashboard, Magazine, Ticket, Atlas, Newspaper, Signal, Arcana, Lab Notes, Recipe Card, Dojo, Harbor Log, Exhibit, Playbill, Training Log, Library Card, and Arena. Each family changes the document structure, headings, tables, and section order, not only the colors. Themes that share a family use different structural variants: work-first, profile-first, dossier, interview, programme, field log, column, broadcast schedule, card spread, experiment log, recipe method, training forms, catalogue card, match report, and more. Every family has two to four palettes/style packs.
- **Named themes include:** Blueprint, Blueprint Light, Pixel Quest, Pixel Dungeon, Pixel Sunset, Film Noir, Film Noir Sepia, Solar, Solar Grove, Neubrutalism, Neubrutalism Candy, Neubrutalism Mint, Split Slate, Split Paper, Split Plum, Milestone, Roadmap, Timeline Mono, Mosaic Indigo, Mosaic Clay, Mosaic Cream, Zine Riot, Zine Acid, Minimal Ink, Minimal Sage, Minimal Night, Resume, Resume Mono, Resume Slate, Resume Sage, Pulse, Pulse Slate, Pulse Amber, Pulse Mint, Cover Story, Cover Story Night, Cover Story Press, Cover Story Olive, Boarding Pass, Backstage Pass, Festival Pass, Day Pass, Field Atlas, Field Atlas Night, Field Atlas Ember, Field Atlas Moss, Broadsheet, Broadsheet Night, Broadsheet Wire, Broadsheet Sepia, Signal, Signal Tape, Signal Night, Signal Mint, Arcana, Arcana Rose, Arcana Bone, Arcana Night, Lab Notes, Lab Notes Dark, Lab Notes Mint, Lab Notes Amber, Recipe Card, Recipe Card Night, Recipe Card Herb, Recipe Card Chili, Dojo, Dojo Night, Dojo Ember, Dojo Jade, Harbor Log, Harbor Log Night, Harbor Log Dusk, Harbor Log Chart, Exhibit, Exhibit Night, Exhibit Sand, Exhibit Rose, Playbill, Playbill Night, Playbill Gold, Playbill Rose, Training Log, Training Log Lime, Training Log Coral, Training Log Night, Library Card, Library Card Night, Library Card Green, Library Card Blue, Matchday, Matchday Night, Matchday Sky, and Matchday Red.
- **Large-library picker:** search the theme dock by name, mood, or family, filter with the family menu, and use the gallery search plus family filters. The gallery renders posters lazily and memoizes cards for speed on desktop and mobile.
- **Live preview:** updates as you type; switch GitHub-style light/dark appearance and simulate phone-width preview. The Markdown tab shows the selected output. GitHub controls the actual page appearance.
- **Actions:** New blank, restore the sample, save/forget an on-device draft, import/export JSON, copy or download Markdown, download SVG artwork, and export a complete ZIP containing README.md, all required local assets and installation notes.
- **Local workspace:** the editor stays in memory by default. Save a draft explicitly in local storage, clear it whenever you wish, or import/export an editable JSON profile. Favorites remain on this browser. No account or app backend; the default hosted artwork is independent of profile details.
- **No fake content:** there are no invented users, testimonials, or stats. The live-activity link opens the GitHub profile instead of inventing or caching metrics.

## Real GitHub artwork (2.1)

GitHub controls the background, fonts, tables and spacing of a README. The preview uses GitHub-style light and dark appearance rather than a custom theme stylesheet. Theme colors live inside genuine image files, so even the yellow Neubrutalism artwork remains yellow when the page is dark.

- **Copy-ready** (default): paste the generated Markdown into any GitHub README. The color artwork is served by ReadmeForge itself at versioned, public URLs. No personal data is embedded in the hosted artwork. Native Markdown supplies your name, projects, skills and links; no external badge or live-stats image service is required.
- **Personalized kit**: select this preview mode to see your customized artwork, then download the ZIP. Extract it and upload the README and the complete assets/readme folder together in the destination repository. Relative paths work on any branch or in a directory, provided the folder stays next to its README.
- **Native GitHub rendering**: the host decides its light/dark background and styling. Only the artwork itself can have custom colors, borders, typography and decorations. Optional activity is linked to the public GitHub profile rather than appearing as unreliable external charts.

The build generates and publishes the actual hosted SVG files for all 100 themes. The site does not upload personal profile details. Personalized SVGs are generated in your own browser.

## GitHub-safe output

Every theme writes Markdown that renders on github.com:

- No `<style>`, `<script>`, `class`, `style`, event handlers, CSS, or JavaScript.
- Only GitHub-friendly Markdown and simple HTML (headings, tables, links, code and images).
- Every HTML `<img>` has non-empty alt text and `loading="lazy"`.
- Image URLs are hosted HTTPS or local relative paths; links use http(s) or mailto.
- User text is escaped before it reaches the Markdown and SVG files.
- Skills stay readable as text rather than depending on remote badge services.

The preview renders the same Markdown with `marked` and DOMPurify into a sandboxed inline iframe. The iframe has no script permission. The parent page writes sanitized HTML and a GitHub-style light or dark approximation into it, using exactly the exported artwork.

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

To deploy to another repository, change `base` in `vite.config.ts` and `HOSTED_ART_BASE` in `src/lib/svgAssets.ts` to the new site location, push to `main`, and set **Settings → Pages → Source** to **GitHub Actions**.

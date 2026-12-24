# ReadmeForge Studio 3.3

**Your code. Your identity. Beyond a banner.**

ReadmeForge is a browser-based design engine for GitHub profile and repository READMEs. Create a distinct document composition, select a visual identity, edit individual blocks and generate GitHub-compatible Markdown and SVG files. No account, server or API key is required to use the editor.

**[Launch ReadmeForge Studio](https://gamesiteonline.github.io/readmeforge/)** · Developed by Fahad Mohammed / GameSite Online

## What's new

**3.3 Liquid Glass-inspired materials:** A full web-native material system with reflective edges, adaptive translucent navigation, rounded floating controls, original glass artwork, layered studio surfaces, and a consistent Liquid Glass appearance across the gallery and Studio. Reduced motion, reduced transparency, high contrast and browsers without backdrop filtering have comfortable fallbacks. These materials belong to the editor, not exported GitHub Markdown. Inspired by [Apple materials guidance](https://developer.apple.com/design/human-interface-guidelines/materials).

**3.2 design system:** System, light and dark website appearance, independent GitHub preview controls, a desktop/mobile preview switch, full-layout gallery thumbnails and a design-resource center with direct Studio shortcuts. Inspired by Apple’s [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/), using original READMEForge graphics and UI.

**3.1 design gallery:** Discover original layouts in an editorial storefront, preview complete sample documents in both appearances, switch palettes and arrangements, save favorites locally, then open the redesigned light workspace. The gallery is an independent READMEForge design; it does not use Apple branding or App Store content.


- 25 original layout families, each with four content arrangements and ten palettes: 100 structural arrangements, 1,000 selectable combinations. Color variants are not advertised as 1,000 unique layouts.
- All 100 Studio 2.1 themes remain in **Classic**. All original `art/v2.1/` image URLs remain deployed.
- Personal portfolios, arcade quest logs, terminal profiles, magazines, dashboards, film credits, blueprints, research notes, pixel inventories, résumés, passports, minimal text pages, product launches, documentation, open source projects, app releases and learning guides.
- Modular blocks: add, duplicate, remove, rearrange by drag or buttons, select presentation and image width, edit text, undo/redo, save drafts and import/export design JSON.
- Art laboratory: personalized SVG covers with 32 graphic forms, typography, title, subtitle, height, palette, alignment, animated accent and light/dark identity board.
- Public GitHub user and owned repository import; choose public projects and add real language metadata. No invented metrics or private GitHub access.
- Searchable technology catalog, social links, project gallery, code, documentation, roadmap, collapsible notes, badges, optional public widgets, and automated profile kits.
- Mobile editing, real generated images in a sanitized GitHub-style preview, dark/light and narrow preview switches, and Markdown view.

## Three export modes

| Mode | What you receive | How to use |
| --- | --- | --- |
| Copy-ready | Native Markdown and pre-published generic design cover | Copy into your README. No personal artwork upload is necessary. |
| Personalized ZIP | README, generated SVGs, editable design JSON and instructions | Extract the archive and upload README.md plus **all** files under `assets/readme/` together. |
| Live profile kit | Personalized ZIP plus selected GitHub Actions workflows and scripts | Upload the generated files, enable Actions and run the workflow manually. The game needs Issues enabled and assumes a username/username profile repository. |

Personal artwork remains local until you upload it. Keep the optional editable JSON private if it contains contact details; do not commit it unless intended. All local artwork uses relative paths so it works on the selected branch. Copy-ready covers use stable versioned HTTPS URLs. The Classic editor preserves its existing v2.1 export format and draft/favorites; the new studio has separate local design storage and can import older profile JSON.

## Widget reliability and automation

Optional widgets include statistics, streak, top languages, technology icons, badges, visitor-request counters, typing, coding time, listening-status images, quotes, blog and support links. Public service data and uptime are not guaranteed, and requests are visible to providers. Visitor counters need not count unique people. The preview may show provider images; external images are never mandatory for normal layouts.

The shared trophy, activity-graph and contributor-stats endpoints returned payment errors during the release audit. Instead, the Live kit can calculate original milestone awards (not official GitHub achievements), a chart of recent public events and top public owned repositories by stars using the public GitHub API. Stats show the snapshot date. No data is invented; unrefreshed art shows a pending message. The repository scan is bounded to 1,000 public owned repositories; recent event counts come from up to the latest 100 public events returned, not all contributions. The refresh workflow uses GitHub's repository token and pinned action commits; it refreshes the selected local assets. Contribution snake uses the upstream [Platane/snk](https://github.com/Platane/snk) action. The issue-based tic-tac-toe game validates a numbered move from an opened issue, plays a deterministic bot move, and renders a board; it does not execute the issue body. A finished board can be reset. No workflow is installed into anybody's repository by this website.

Live workflows are opt-in; users must enable Actions, allow the repository's workflow to commit generated files, and manually verify their first run. Scheduled runs can be delayed or disabled on inactive repositories. No paid service is required by the editor.

## GitHub compatibility

GitHub decides the page background, body fonts and responsive container. All custom artwork lives in SVG files, not CSS inside README.md. Native Markdown and safe HTML keep text, links and project details accessible. Image blocks have alt text, input is escaped, and the preview uses DOMPurify and a sandboxed iframe without script privileges. The preview is an approximation, not the GitHub website itself. Artwork sizes and chosen presentation affect supported blocks; table layouts may scroll on small screens. No CSS, JS, classes or inline styles are exported into the README itself. Optional external providers or user-supplied image URLs can fail; the core copy-ready and local-art kits do not require them.

## Development

```sh
npm install
npm run dev
npm test
npm run build
```

The static site is deployed by GitHub Pages Actions. The Vite build emits both `art/v2.1/` (476 legacy assets) and `art/v3/` (250 new hosted covers). Preserve the old URLs on every deployment. For a different Pages origin, update the Vite base and hosted artwork base constants.

## References and credits

The architecture and artwork in Studio 3.0 are original. These public examples informed our feature and layout research; we did not copy their personal content, images, or GPL application source.

- [MaxRohowsky/best-github-profile-readme](https://github.com/MaxRohowsky/best-github-profile-readme)
- [Capsule Render](https://github.com/kyechan99/capsule-render)
- [GPRM](https://github.com/VishwaGauravIn/github-profile-readme-maker)
- [Awesome README](https://github.com/matiassingers/awesome-readme)
- [Awesome GitHub Profile README](https://github.com/abhisheknaiidu/awesome-github-profile-readme)
- [Salesp07 profile](https://github.com/salesp07/salesp07)
- [Andrew6rant profile](https://github.com/Andrew6rant/Andrew6rant)
- [Zzetao gallery](https://zzetao.github.io/awesome-github-profile/)

Optional provider credits: [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats), [GitHub Readme Streak Stats](https://github.com/DenverCoder1/github-readme-streak-stats), [Readme Typing SVG](https://github.com/DenverCoder1/readme-typing-svg), [Shields.io](https://shields.io/), [Skill Icons](https://github.com/tandpfun/skill-icons), [GitHub Profile Views Counter](https://github.com/antonkomarev/github-profile-views-counter), [GitHub Readme Quotes](https://github.com/PiyushSuthar/github-readme-quotes) and [Platane/snk](https://github.com/Platane/snk).

See [GitHub formatting documentation](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/quickstart-for-writing-on-github) for supported Markdown behavior.

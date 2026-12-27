# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) and other coding agents working in this repository. `AGENTS.md` is a symlink to it, so edit this file only.

## Project Overview

hishaam.dev is the personal site of Md Hishaam Akhtar: backend engineer at Groww (Customer Engagement Platform) and co-founder of Harf Studios with Vaniya Adeeb. It is one static page, built with Astro and deployed to GitHub Pages.

## Commands

```bash
npm run dev              # Dev server at http://localhost:4321
npm run build            # Static build into dist/
npm run preview          # Serve dist/
npm run quality          # astro check + eslint + prettier --check + vitest (the pre-commit hook)
npm test                 # Vitest only
npm run lint:fix         # ESLint auto-fix
npm run format           # Prettier write
npm run favicon          # Regenerate public/favicon.svg
npm run preview:readme   # Rebuild and copy the social card to .github/assets for the README
```

Run `npm run quality` before declaring any change done. CI runs the same steps.

## Architecture

```
src/
  consts.ts              Site metadata: name, title, description, links, OG image alt
  data/eggs.ts           What the Easter eggs say
  data/profile.ts        Every word on the page (intro, about, work, projects, ...)
  data/story.ts          Every word of the story, and the projects' one-stroke drawings
  layouts/Base.astro     <head>: SEO, OG/Twitter, icons, fonts, JSON-LD; the page column
  pages/index.astro      The page: row of sections, intro, <Section>s, colophon, and the section-jump script
  pages/404.astro        Not found (noindex)
  pages/story.astro      /story: his story, a chapter to a screen, along one line
  pages/og.png.ts        1200x630 social card (satori + resvg + sharp), built at build time
  pages/portrait.jpg.ts  Stable portrait URL for structured data
  pages/favicon.ico.ts, apple-touch-icon.png.ts, icon-512.png.ts   Rasterised from public/favicon.svg
  pages/robots.txt.ts, llms.txt.ts, manifest.webmanifest.ts
  components/Section.astro, Colophon.astro, LinkedText.astro
  components/Guitars.astro   His three guitars, the strings, and the zoomed chord (/story)
  lib/anchors.ts         Every section and project anchor on the home page
  lib/eggs.ts, hatch.ts, way-home.ts   The Easter eggs' logic, pure and tested
  scripts/               The Easter eggs in the browser (eggs.ts listens, the rest draw)
  lib/schema.ts          JSON-LD graph: WebSite, ProfilePage, Person, Organizations, ScholarlyArticle
  lib/social-image.ts    The OG card layout
  lib/icons.ts           Icon rasteriser and a tiny ICO encoder
  lib/line.ts, shapes.ts, score.ts, chords.ts   The story's shapes, its tunes, and the guitar's chords
  lib/guitar.ts          The outlines of his guitars, measured from photographs
  lib/rosette.ts         The ring round the C40's soundhole
  scripts/story.ts, drawings.ts   Moving through the story and hearing taps, and what a tap does in each chapter
  scripts/music.ts, sound.ts   A phrase to a tap, and the recordings it is played on
  styles/global.css      Tailwind import, palette tokens, base type, the .frame grid and .serif voice
scripts/build-guitar.mjs    Packs the story's guitar recordings (see src/assets/guitar)
scripts/build-flame.mjs     Paints the PRS's flamed top and head (src/assets/guitar/flame-*.webp)
scripts/build-favicon.mjs   Writes public/favicon.svg (glyph as path, via satori)
tests/                      Vitest: page SEO/a11y contract, content invariants, every endpoint
```

Components only arrange content. To change copy, edit `src/data/profile.ts` or `src/consts.ts`, not the templates.

## Design Rules (from the owner; do not drift)

- **Simple and elegant.** Three columns on a wide screen: a rail (portrait, section names), the body, and a notes column (dates, links, stacks), folding to one column on a phone. Everything to read starts on one vertical line. Headings sit in the rail and stay in view while their section scrolls. No decorative systems: no grids, title blocks, drafting marks, cards, mono labels. `DESIGN.md` has the measurements.
- **Palette:** mint `#e3fcec` background, brown `#7f5539` for the name and headings, green `#386641` for links, near-black `#2d2d2d` for text, warm grey `#66594e` for dates and quiet text. **Light only. No dark mode.**
- **Type:** headings in serif, body in sans. Cormorant Garamond (500 and 600, with italics, via `.serif`) for the name, the one-sentence introduction under it, and section and entry names. Ysabeau Office (400 and 600, plus 400 italic) for everything read at length, About and Contact included, at about 18px on phones and 20px on laptops. Noto Nastaliq Urdu only for the word حرف next to Harf Studios and its three letters in the notes there. The name is the largest thing on the page (one line, `min(4.5rem, 100cqi / 7.8)`); the introduction under it is one plain sentence at a modest size, not a headline.
- **Identity:** engineer first. **No Islamic or Mughal visual motifs** (arches, gold flecks, manuscript ornament). Urdu appears only in the Harf context. Keep the bi-flag triple rule and "Bi, and proud of it." under the name.
- **Harf** is one entry under Work, with a description. No book cover or product images. Vaniya's name links to her Instagram and does not appear in the intro line.
- **Almost no animation.** No entrance effects and no smooth scrolling; scrolling must stay at full frame rate. The two exceptions answer the reader: the short eased landing when the row of sections or the index of projects jumps to one (script at the foot of `index.astro`), and the underline fade in both. Both respect reduced motion. Easter eggs may move too, because the visitor set them off (`DESIGN.md` lists them); nothing about them may show, or be hinted at, before that.
- **Navigation:** on a wide screen, a plain row of the main sections stays at the top of the window and marks the current one, and the projects are listed by name in the rail beside them. Phones and tablets have none; the owner tried a menu there and dropped it. Don't add one back.
- **The story (`/story`)** is where play belongs: drawings that answer a tap, and music, but only ever in answer to one. Keep the drawings hairline, minimal and nearly without colour. The rules above about motion are for the home page. `DESIGN.md` has its own section; keep its facts to what he has confirmed.
- **Bullets:** the thin brown dash defined in `index.astro` (`.points`), not discs.
- **Links:** names of jobs and projects are plain text; their links live in the notes column.

## Copy Rules

- First person, plain and specific. It must not read as AI-written: no em dashes in the data (a test enforces this), no "passionate", no stacked adjectives.
- Keep these two lines word for word: "ideas that question norms and tools that quietly empower." and "Above all, I believe engineering should be inclusive by design: thoughtful, humane, and built to serve those most often left out." (tested)
- The About section is about him (mental health, fairer learning, Urdu), not a list of tech.
- Ground project copy in each repo's README (sibling folders in `~/Downloads/Projects`). Do not invent numbers or claims.
- Harf's Instagram is a page of carousels (Urdu words, poetry, films). Never say "videos".
- Groww copy focuses on the strongest engineering: the multi-tenant architecture, the Journeys micro-batch cut from an hour to five minutes, MF Prime recommendations (around two million a day; keep it rounded, never the exact figure), the cost and performance work, the real-time migrations. The insurance product was never released; say so, and name no insurers. No intern bullets.
- Don't overwrite or shorten existing copy unless asked. Shorter is not automatically better here.

## Gotchas

- `compressHTML: true` in `astro.config.mjs` is deliberate. Astro 7's default (`"jsx"`) strips whitespace at line breaks around expressions and glues words together ("© 2026Md Hishaam").
- Fonts use the Fontsource provider (downloaded at build time). The npm provider only resolves each package's default weight. A font entry fetches every weight and style combination it lists, so the one italic line of body text has its own entry (`--font-ysabeau-italic`, 400, Latin only) and nothing fetches a 600 italic. The build fails if the Fontsource CDN refuses a file, which it did for some Ysabeau italics in November 2026; keep the list to what the page uses.
- Astro is pinned to exactly 7.4.13. From 7.4.14 (7.5.1 included) the build stops writing a metric-matched fallback face for the italic entry and labels every other fallback face with one weight and style, so the font swap can shift the layout. Before raising the pin, build and compare the `@font-face` rules in `dist/index.html`.
- Satori matches faces by weight, not style: the OG card registers its italic under a separate family name (`Cormorant Italic`). Satori adds borders outside the box (see the favicon script). Satori reads WOFF, not WOFF2, so the OG card and favicon read static files from `@fontsource/cormorant-garamond`.
- Prettier reflows code. When editing with scripted string replacement, re-read the file first.
- Astro's dev toolbar is disabled because it cost frames while scrolling.
- `hero.lede` is also the sentence on the OG card. After changing it, build and look at `dist/og.png`: the card's text width in `src/lib/social-image.ts` is set so the line never breaks at the hyphen in "co-founder".

## Deploy

`.github/workflows/deploy.yml` runs on pushes to `master` (and checks on PRs): `npm ci`, check, lint, format check, test, build, then uploads `dist/` to GitHub Pages. The custom domain `hishaam.dev` is set in the repo's Pages settings and in `public/CNAME`.

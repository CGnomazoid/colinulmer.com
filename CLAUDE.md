# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a static personal portfolio website for Colin Ulmer (colinulmer.com). There is no build system, no framework, no package manager — just plain HTML, CSS, and vanilla JavaScript served as-is.

## Development

Open any `.html` file directly in a browser, or serve the directory with any static file server:

```bash
python3 -m http.server 8000
# or
npx serve .
```

There are no tests, no linting configuration, and no compilation steps.

## Architecture

All pages share a single `style.css` and `script.js`.

**Pages:**
- `index.html` — Landing page with fullscreen video hero and glass card navigation
- `about.html` — Bio in a scrollable glass card
- `projects.html` — Project grid with NDA password gate
- `contact.html` — Contact links
- `elementa.html`, `horizon-lounge.html` — Open project detail pages
- `expressions-of-america.html`, `nbc-hollywood-bowl.html`, `wondrous-journeys.html` — NDA-protected project detail pages (require password to view)

**Design system (`style.css`):**
- CSS custom properties defined in `:root` — use these for colors, spacing, radii, and blur values rather than hardcoding
- "Liquid glass" aesthetic: frosted glass cards using `backdrop-filter: blur()`, layered `inset` box shadows, and subtle gradients
- Cursor spotlight effect on glass cards: `--mouse-x`/`--mouse-y` CSS variables set by `script.js` drive a radial gradient `::before` pseudo-element that fades in on hover
- Responsive breakpoint at `700px` (mobile)

**NDA password gate:**
- `projects.html` has inline JS that gates the NDA project cards behind a modal. The password is hardcoded as `'Cerberus'` in both `projects.html` (inline `<script>`) and `script.js` (for individual NDA project pages).
- Unlock state is persisted in `sessionStorage` under key `nda_unlocked`.

**Assets:**
- `assets/videos/` — Hero background video (`CU-DotCom-Splash-TMed.mp4`) and WebP still frame poster
- `assets/images/` — OG/Twitter thumbnail (`Thumbnail.webp`)
- `assets/favicons/` — Site favicon
- `assets/nda/` — NDA project assets (not committed)

## Adding a New Project Page

1. Copy an existing project detail page (e.g. `elementa.html`) as a template
2. Update `<title>`, meta tags, and page content
3. Add a `.project-card` entry in `projects.html` linking to the new page
4. If NDA-protected, add it inside `#ndaUnlocked` in `projects.html` and include the `pwOverlay` / `pwContent` password gate markup from an existing NDA page

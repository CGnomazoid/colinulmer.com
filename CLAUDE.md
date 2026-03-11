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

The site is a single-page app:
- `index.html` — Contains all views (`home`, `about`, `projects`, `contact`, and dynamic `project` detail container)
- `style.css` — Shared design system and component styles for all views
- `script.js` — Hash-based router, view activation, project detail rendering, and interactive UI behavior

**Design system (`style.css`):**
- CSS custom properties defined in `:root` — use these for colors, spacing, radii, and blur values rather than hardcoding
- "Liquid glass" aesthetic: frosted glass cards using `backdrop-filter: blur()`, layered `inset` box shadows, and subtle gradients
- Cursor spotlight effect on glass cards: `--mouse-x`/`--mouse-y` CSS variables set by `script.js` drive a radial gradient `::before` pseudo-element that fades in on hover
- Responsive breakpoint at `700px` (mobile)

**Routing:**
- Views use hash routes (`#about`, `#projects`, `#contact`, `#project/<slug>`)
- `script.js` parses the current hash at startup so direct links and reloads restore the correct view

**NDA handling:**
- NDA case studies are not shipped as client-side page content
- The projects view provides a direct "Request Access" CTA via email

**Assets:**
- `assets/videos/` — Hero background video (`CU-DotCom-Splash-TMed.mp4`) and WebP still frame poster
- `assets/images/` — OG/Twitter thumbnail (`Thumbnail.webp`)
- `assets/favicons/` — Site favicon
- `assets/nda/` — NDA project assets (not committed)

## Adding a New Project Page

1. Add a new project entry to `PROJECTS` in `script.js` (keyed by slug)
2. Add a corresponding `.project-card` button in the `#view-projects` section of `index.html` using `data-project="<slug>"`
3. Verify the route `#project/<slug>` renders correctly and deep-links after reload

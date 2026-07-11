# colinulmer.com

Personal portfolio site for **Colin Ulmer**, Creative Technologist based in Redmond, WA.

**Live site:** [https://colinulmer.com](https://colinulmer.com)

## Local Development

No build step or dependencies required.

```bash
# Option 1
python3 -m http.server 5173

# Option 2
npx serve .
```

Open **http://localhost:5173**

## Features

- Single-page app with hash-based routing and `history.pushState`
- Client-side encrypted protected projects (AES-GCM with PBKDF2, 600k iterations)
- **Games arcade** at `/games/` with **Flappy Colin** and **Snake Colin**
- Shared decorative-video helper (respects `prefers-reduced-motion`, recovers from bfcache)
- Shared mobile/tablet warning modal for game pages
- Strong mobile experience on the portfolio (safe-area insets, touch targets)
- Modern favicon set (SVG + multiple PNG sizes) + web app manifest

## Tech Stack

- Vanilla HTML, CSS, and JavaScript
- No frameworks, no build tools, no bundlers
- Web Crypto API for client-side decryption
- Canvas 2D for the games

## Project Structure

```
.
├── index.html              # Main portfolio
├── style.css
├── script.js
├── assets/
│   ├── css/mobile-warn.css # Shared game modal styles
│   ├── js/
│   │   ├── decorative-video.js
│   │   └── mobile-warn.js
│   ├── images/
│   ├── videos/
│   └── favicons/
├── games/                  # Game picker
├── flappy-colin/           # Flappy-style easter egg
├── snake-colin/            # Snake-style easter egg
├── manifest.json
├── sitemap.xml
└── robots.txt
```

## Deployment

Pushes to the `main` branch trigger a GitHub Action (`.github/workflows/deploy.yml`) that deploys the site via FTP to Bluehost.

Work in progress lives on the `dev` branch — merge to `main` when ready to ship.

## License

Personal portfolio. All rights reserved.

---

Made with too many late nights and two very persistent Colins (one flapping, one slithering).

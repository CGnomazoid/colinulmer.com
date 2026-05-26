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
- Fully playable **Flappy Colin** easter egg game with responsive portrait/landscape support
- Strong mobile experience (safe-area insets, proper touch targets, bfcache video handling)
- Modern favicon set (SVG + multiple PNG sizes) + web app manifest
- Decorative background video that respects `prefers-reduced-motion`

## Tech Stack

- Vanilla HTML, CSS, and JavaScript
- No frameworks, no build tools, no bundlers
- Web Crypto API for client-side decryption
- Canvas 2D for the game

## Project Structure

```
.
├── index.html          # Main portfolio
├── style.css
├── script.js
├── flappy-colin/       # Easter egg game
│   ├── index.html
│   ├── flappy-colin.js
│   └── flappy-colin.css
├── assets/
│   ├── images/
│   ├── videos/
│   └── favicons/
├── manifest.json
├── sitemap.xml
└── robots.txt
```

## Deployment

Pushes to the `main` branch trigger a GitHub Action (`.github/workflows/deploy.yml`) that deploys the site via FTP to Bluehost.

## License

Personal portfolio. All rights reserved.

---

Made with too many late nights and one very persistent Flappy Colin.
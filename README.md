# Colin Ulmer — colinulmer.com

![Portfolio Preview](https://colinulmer.com/assets/hero-image.jpg) <!-- Replace with actual screenshot if desired -->

**Personal portfolio website** for Colin Ulmer, Entertainment Technologist and Creative Technologist based in Pasadena, California.

## ✨ Highlights

- Immersive, cinematic single-page experience
- Client-side encrypted NDA-protected project showcases using Web Crypto API
- Interactive **Flappy Colin** easter egg game
- Fully responsive design with strong accessibility foundations
- Automated Playwright E2E testing
- GitHub Actions CI/CD pipeline for deployment

## 🛠 Tech Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (no heavy frameworks)
- **Testing**: Playwright
- **Deployment**: FTP to Bluehost via GitHub Actions
- **Security**: Web Crypto for client-side decryption of protected content

## 🚀 Getting Started

### Local Development

```bash
# Clone the repository
git clone https://github.com/CGnomazoid/colinulmer.com.git
cd colinulmer.com

# Open index.html directly in your browser
# Or serve it locally with any static server (e.g. Python, Live Server)
```

### Running Tests

```bash
npm install
npx playwright test
```

## 📁 Project Structure

```
├── index.html                 # Main portfolio entry point
├── scripts/                   # Core JavaScript logic
├── flappy-colin/              # Easter egg mini-game
├── assets/                    # Images, videos, and media
├── .github/workflows/         # CI/CD pipelines
└── scripts/asset-integrity.js # Asset integrity checking
```

## 🔐 NDA Project Protection

Some client work is hidden behind client-side encryption. Authorized viewers receive a decryption key to unlock protected sections directly in the browser.

## 📬 Contact

- Website: [colinulmer.com](https://colinulmer.com)
- GitHub: [@CGnomazoid](https://github.com/CGnomazoid)

## 🤝 Contributing

This is a personal portfolio. Feel free to open issues or PRs for improvements!

---

Built with passion for storytelling through technology.
# colinulmer.com

**Personal portfolio website** for Colin Ulmer — Creative Technologist, VFX Supervisor, and Immersive Experience Developer.

[![Live Site](https://img.shields.io/badge/Live%20Site-colinulmer.com-blue)](https://colinulmer.com)

## ✨ Features

- Cinematic single-page portfolio with immersive hero video
- Client-side **NDA protection** using Web Crypto API for sensitive projects
- Fully responsive, accessible design with smooth interactions
- Flappy Colin easter egg game
- Comprehensive Playwright E2E tests
- Automated FTP deployment to Bluehost via GitHub Actions

## 🛠 Tech Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Animations**: CSS + GSAP-style vanilla JS
- **Testing**: Playwright
- **Deployment**: GitHub Actions + FTP
- **Security**: Web Crypto API

## 🚀 Local Development

```bash
# 1. Clone the repository
git clone https://github.com/CGnomazoid/colinulmer.com.git
cd colinulmer.com

# 2. Open the site
# Option A: Use a local server (recommended)
npx serve .

# Option B: Python (if you have it)
python3 -m http.server 8000
```

Then visit `http://localhost:3000` (or 8000).

## 🧪 Testing

```bash
npm test
```

Runs the full Playwright test suite.

## 📦 Deployment

Pushing to `main` automatically triggers deployment to the live site via GitHub Actions.

## 📁 Project Structure

```
├── index.html                 # Main portfolio page
├── assets/                    # Images, videos, and media
├── scripts/                   # Core JavaScript
├── flappy-colin/              # Easter egg game
├── tests/                     # Playwright E2E tests
├── .github/workflows/         # CI/CD pipelines
└── scripts/asset-integrity/   # Asset hash verification
```

## 🔒 Security Note

Select client projects are encrypted client-side and can only be decrypted with the correct passphrase provided directly by Colin. This ensures NDA compliance while still showcasing the work.

## License

© Colin Ulmer. All rights reserved.

---

Built with passion for visual effects, immersive experiences, and clean technical execution.

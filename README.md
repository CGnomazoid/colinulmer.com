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

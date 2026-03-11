#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

required_files=(
  "index.html"
  "style.css"
  "script.js"
  "assets/videos/CU-DotCom-Splash-TMed.mp4"
  "assets/videos/StillFrame.webp"
  "assets/images/Thumbnail.webp"
  "assets/favicons/cu-dotcom-fav.jpeg"
  "assets/docs/Colin Ulmer Resume Q1-2026.pdf"
)

missing=0
for f in "${required_files[@]}"; do
  if [[ ! -f "$ROOT_DIR/$f" ]]; then
    echo "Missing required file: $f"
    missing=1
  fi
done

if [[ $missing -ne 0 ]]; then
  exit 1
fi

echo "Asset integrity check passed."

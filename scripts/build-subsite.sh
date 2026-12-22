#!/usr/bin/env bash
# Build the Galley starter as a subsite: https://www.lhzhang.cn/starter/
# Usage: bash scripts/build-subsite.sh
set -e
cd "$(dirname "$0")/.."
PNPM="${PNPM:-C:/Users/eddyz/AppData/Local/hermes/tools/pnpm-12.15.0-win32-x64/pnpm}"
rm -rf dist
"$PNPM" exec astro build --site https://www.lhzhang.cn --base /starter
echo "pages: $(find dist -name 'index.html' | wc -l) | files: $(find dist -type f | wc -l) | $(du -sh dist | cut -f1)"

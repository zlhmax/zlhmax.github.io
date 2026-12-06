#!/usr/bin/env bash
# 本站完整构建：astro build → 代码块主题补丁 → 旧 URL 跳转页
# 用法： bash scripts/build-site.sh
set -euo pipefail
cd "$(dirname "$0")/.."
PNPM="C:/Users/eddyz/AppData/Local/hermes/tools/pnpm-12.15.0-win32-x64/pnpm"
PY="$LOCALAPPDATA/Programs/Python/Python312/python.exe"

rm -rf dist
"$PNPM" build
"$PY" scripts/patch-code-theme.py dist
"$PY" scripts/old-url-redirects.py dist
echo "  pages: $(find dist -name 'index.html' | wc -l) | files: $(find dist -type f | wc -l) | $(du -sh dist | cut -f1)"

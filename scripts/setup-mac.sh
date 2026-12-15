#!/usr/bin/env bash
set -euo pipefail

# Local macOS setup & launch script for the SALORA Astro website.
# Usage:
#   bash scripts/setup-mac.sh
#   bash scripts/setup-mac.sh --build-only

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> SALORA local Astro environment: $ROOT_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Please install Node.js 22+ from https://nodejs.org (or 'brew install node') and re-run."
  exit 1
fi

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "Found Node.js $(node -v), but Node 22 or newer is required. Please upgrade Node.js and re-run."
  exit 1
fi

if ! command -v pnpm >/dev/null 2>&1; then
  echo "==> Installing pnpm@12.21.0 globally..."
  npm install -g pnpm@12.21.0
fi

echo "==> Installing workspace dependencies..."
pnpm install

echo "==> Building SALORA Astro site..."
pnpm astro:build

if [ "${1:-}" = "--build-only" ]; then
  echo "==> Build complete at apps/astro/dist"
  exit 0
fi

echo "==> Starting local SALORA Astro preview on http://localhost:4321"
exec pnpm astro:dev

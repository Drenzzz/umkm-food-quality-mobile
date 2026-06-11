#!/usr/bin/env bash
# Build the web SPA for production deployment.
#
# Usage: ./scripts/build-web.sh [api-base-url]
# Default api-base-url: /api (same-origin proxied by Nginx)
#
# For Android, build the APK separately with `bun run android:run`
# and set VITE_API_BASE_URL=https://foodqcheck.drenzzz.dev/api in .env.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${APP_DIR}"

API_BASE_URL="${1:-/api}"

if [[ ! -f "package.json" ]] || ! command -v bun >/dev/null 2>&1; then
  echo "[FAIL] Run from mobile project root and install bun first." >&2
  exit 1
fi

echo "=== Installing dependencies"
bun install --frozen-lockfile

echo "=== Building web app with VITE_API_BASE_URL=${API_BASE_URL}"
VITE_API_BASE_URL="${API_BASE_URL}" bun run build

echo "=== Build complete"
echo "    dist/ contains the production bundle."
echo "    Sync to VPS with: rsync -avz dist/ user@vps:/opt/foodqcheck/web/"

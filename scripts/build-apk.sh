#!/usr/bin/env bash
# Build the Android APK (debug or release).
#
# Usage:
#   ./scripts/build-apk.sh debug
#   ./scripts/build-apk.sh release
#   ./scripts/build-apk.sh release release.keystore foodqcheck
#   ./scripts/build-apk.sh release release.keystore foodqcheck -p <password>
#
# Output: android/app/build/outputs/apk/{debug,release}/app-{debug,release}.apk
#
# Env:
#   KEYSTORE_PASSWORD  - skip the interactive password prompt when set

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${APP_DIR}"

VARIANT="${1:-debug}"
KEYSTORE="${2:-}"
KEY_ALIAS="${3:-}"

if [[ "${VARIANT}" != "debug" && "${VARIANT}" != "release" ]]; then
  echo "Usage: $0 [debug|release] [<keystore-path> <alias> [-p <password>]]" >&2
  exit 1
fi

# Shift past positional args if -p password was provided
if [[ "${4:-}" == "-p" ]]; then
  KEYSTORE_PASSWORD="${5:-}"
fi

if ! command -v bun >/dev/null 2>&1; then
  echo "[FAIL] bun not found. Install: https://bun.sh" >&2
  exit 1
fi

if [[ ! -d "android" ]]; then
  echo "[FAIL] android/ directory missing. Run 'bun run cap:sync android' first." >&2
  exit 1
fi

echo "=== 1/5 Installing JS dependencies"
bun install --frozen-lockfile

VITE_API_BASE_URL="https://foodqcheck.drenzzz.dev/api"

if [[ "${VARIANT}" == "release" ]]; then
  echo "=== 2/5 Using API base: ${VITE_API_BASE_URL}"
  echo "=== Building web bundle for Capacitor"
  VITE_API_BASE_URL="${VITE_API_BASE_URL}" bun run build
else
  echo "=== 2/5 Building debug bundle (API base: ${VITE_API_BASE_URL})"
  VITE_API_BASE_URL="${VITE_API_BASE_URL}" bun run build
fi

if [[ -n "${KEYSTORE}" && -n "${KEY_ALIAS}" ]]; then
  # Resolve the keystore path to absolute so it works after we cd into android/
  if [[ "${KEYSTORE}" != /* ]]; then
    KEYSTORE="$(cd "$(dirname "${KEYSTORE}")" 2>/dev/null && pwd)/$(basename "${KEYSTORE}")" || KEYSTORE="${APP_DIR}/${KEYSTORE}"
  fi
  if [[ ! -f "${KEYSTORE}" ]]; then
    echo "[FAIL] Keystore not found: ${KEYSTORE}" >&2
    exit 1
  fi
fi

echo "=== 3/5 Syncing web build to native android"
bun run cap:sync android

cd android

if [[ "${VARIANT}" == "debug" ]]; then
  echo "=== 4/5 Building debug APK"
  ./gradlew assembleDebug
  APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
else
  if [[ -z "${KEYSTORE}" || -z "${KEY_ALIAS}" ]]; then
    echo "=== 4/5 Building UNSIGNED release APK (provide keystore+alias to sign)"
    ./gradlew assembleRelease
    APK_PATH="app/build/outputs/apk/release/app-release-unsigned.apk"
  else
    if [[ -z "${KEYSTORE_PASSWORD:-}" ]]; then
      read -rs -p "Keystore password: " KEYSTORE_PASSWORD
      echo
    fi
    if [[ -z "${KEY_PASSWORD:-}" ]]; then
      read -rs -p "Key password (Enter to use keystore password): " KEY_PASSWORD
      echo
      KEY_PASSWORD="${KEY_PASSWORD:-${KEYSTORE_PASSWORD}}"
    fi
    echo "=== 4/5 Building SIGNED release APK"
    ./gradlew assembleRelease \
      -Pandroid.injected.signing.store.file="${KEYSTORE}" \
      -Pandroid.injected.signing.store.password="${KEYSTORE_PASSWORD}" \
      -Pandroid.injected.signing.key.alias="${KEY_ALIAS}" \
      -Pandroid.injected.signing.key.password="${KEY_PASSWORD}"
    APK_PATH="app/build/outputs/apk/release/app-release.apk"
  fi
fi

echo "=== 5/5 Done"
if [[ -f "${APK_PATH}" ]]; then
  echo "[OK] APK built: ${APP_DIR}/${APK_PATH}"
  ls -lh "${APK_PATH}"
else
  echo "[FAIL] APK not found at ${APK_PATH}" >&2
  exit 1
fi

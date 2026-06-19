# Mobile App

Project ini adalah mobile client berbasis React + Vite yang dibungkus dengan Capacitor untuk Android.

## Quick Start

```bash
cp .env.example .env
bun install
bun run dev               # local dev server (http://localhost:5173)
```

## Build APK (untuk presentasi / demo)

```bash
# Debug APK (no signing required, cepat untuk demo)
./scripts/build-apk.sh debug

# Release APK tanpa signing (untuk testing layout)
./scripts/build-apk.sh release

# Release APK signed (untuk distribusi/Play Store)
./scripts/build-apk.sh release /path/to/keystore.jks my-alias
```

Output APK: `android/app/build/outputs/apk/{debug,release}/`

Install ke device:
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

Lihat `scripts/build-apk.sh --help` untuk detail signing.

## Build Web SPA (untuk hosting di VPS)

```bash
# Same-origin API proxy (recommended untuk production)
./scripts/build-web.sh /api

# Untuk Android yang mengarah ke VPS langsung
VITE_API_BASE_URL=https://foodqcheck.drenzzz.dev/api ./scripts/build-web.sh
```

Output di `dist/`. Upload ke VPS:
```bash
rsync -avz --delete dist/ foodqcheck@<VPS-IP>:/opt/foodqcheck/web/
```

## Backend URL Strategy

Salin file environment lebih dulu:
```bash
cp .env.example .env
```

Gunakan nilai `VITE_API_BASE_URL` sesuai mode:

| Mode | VITE_API_BASE_URL |
|------|-------------------|
| Browser local | `http://localhost:8000` |
| Android emulator (debug) | `http://10.0.2.2:8000` |
| Android device via `adb reverse` | `http://127.0.0.1:8000` |
| Physical device via WiFi | `http://192.168.x.x:8000` |
| Production web SPA (same-origin) | `/api` |
| Production Android APK | `https://foodqcheck.drenzzz.dev/api` |

## Android Workflow

Build dan sync:
```bash
bun run build
bun run cap:sync android
```

Buka Android Studio:
```bash
bun run cap:open:android
```

Tunnel backend lokal ke device via USB:
```bash
bun run android:reverse   # backend di 127.0.0.1:8000 jadi reachable dari device
```

Run ke device:
```bash
bun run android:run
```

## Notes

- `localhost` hanya valid untuk browser web di mesin yang sama dengan backend.
- Android emulator → backend diakses via `10.0.2.2`.
- `adb reverse` → device akses `127.0.0.1:8000` lewat tunnel USB.
- WiFi LAN → device akses IP LAN laptop langsung.

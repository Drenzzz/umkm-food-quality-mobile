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

## Deep Links

App mendukung deep link untuk verifikasi email dan reset password via `foodqcheck://` custom URL scheme (dev) atau `https://foodqcheck.drenzzz.dev/...` (production).

### Testing Deep Link di Emulator (dev)

Ambil token dari log backend, lalu:
```bash
adb shell am start -a android.intent.action.VIEW \
  -d "foodqcheck://verify-email?token=TOKEN_HERE" \
  com.drenzzz.foodqcheck
```

### Production Deep Links (Android App Links)

Untuk release APK dengan App Links:

1. Generate release keystore:
   ```bash
   keytool -genkey -v -keystore release.keystore -alias foodqcheck -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Get SHA-256 fingerprint:
   ```bash
   keytool -list -v -keystore release.keystore -alias foodqcheck
   ```
3. Build signed APK:
   ```bash
   ./scripts/build-apk.sh release release.keystore foodqcheck
   ```
4. Place fingerprint di `ml/model/umkm_food_quality_v1/assetlinks.json`
5. Upload ke VPS via `deploy/copy-model.sh` (assetlinks.json harus di `/.well-known/assetlinks.json`)
6. Update `backend/.env`: `VERIFY_EMAIL_FRONTEND_URL=https://foodqcheck.drenzzz.dev/verify-email`

### Flow Verifikasi Email

1. User register → backend kirim email dengan link verifikasi
2. User klik link → app terbuka langsung (via deep link / App Links)
3. User klik "Verify Email" → selesai
4. Jika user sudah login, klik link verifikasi tetap berhasil (halaman verify bisa diakses kapan saja)

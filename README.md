# Mobile App

Project ini adalah mobile client berbasis React + Vite yang dibungkus dengan Capacitor untuk Android.

## Development Scripts

```bash
bun run dev
bun run build
bun run cap:sync android
bun run cap:open:android
```

## Backend URL Strategy

Salin file environment lebih dulu:

```bash
cp .env.example .env
```

Gunakan nilai `VITE_API_BASE_URL` sesuai mode testing:

- Browser local:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

- Android emulator:

```bash
VITE_API_BASE_URL=http://10.0.2.2:8000
```

- Android device via USB `adb reverse` (recommended for development):

```bash
VITE_API_BASE_URL=http://127.0.0.1:8000
```

- Physical device pada jaringan yang sama:

```bash
VITE_API_BASE_URL=http://192.168.x.x:8000
```

## Android Workflow

Urutan dasar untuk build dan sync Android:

```bash
bun run build
bun run cap:sync android
```

Jika ingin buka Android Studio:

```bash
bun run cap:open:android
```

Jika testing dengan device fisik via USB, aktifkan tunnel backend lokal lebih dulu:

```bash
bun run android:reverse
```

Dengan mode ini, app Android bisa mengakses backend laptop lewat `http://127.0.0.1:8000`.

Jalankan app ke device fisik dengan:

```bash
bun run android:run
```

## Notes

- `localhost` hanya valid untuk browser web yang berjalan di mesin yang sama dengan backend.
- Untuk Android emulator, backend lokal laptop harus diakses lewat `10.0.2.2`.
- Untuk Android device via `adb reverse`, backend lokal laptop harus diakses lewat `127.0.0.1`.
- Untuk device fisik via WiFi, backend lokal laptop harus diakses lewat IP LAN laptop.
- Jika WiFi/LAN memblok koneksi antar device, gunakan mode USB `adb reverse`.

## Deep Links

App mendukung deep link untuk verifikasi email dan reset password via `foodqcheck://` custom URL scheme.

### Testing Deep Link di Emulator

Ambil token dari log backend (baris `Use this link to verify your email`), lalu jalankan:

```bash
adb shell am start -a android.intent.action.VIEW -d "foodqcheck://verify-email?token=TOKEN_HERE" com.drenzzz.foodqcheck
```

### Production Deep Links (Android App Links)

Untuk production, gunakan `https://` scheme dengan domain `foodqcheck.drenzzz.dev`. Persyaratan:

1. Host `/.well-known/assetlinks.json` di domain
2. Tambah intent filter `autoVerify="true"` di `AndroidManifest.xml` untuk `https://foodqcheck.drenzzz.dev`
3. Update backend env: `VERIFY_EMAIL_FRONTEND_URL=https://foodqcheck.drenzzz.dev/verify-email`

### Flow Verifikasi Email

1. User register → backend kirim email dengan link verifikasi
2. User klik link → app terbuka langsung (via deep link)
3. User klik "Verify Email" → selesai
4. Jika user sudah login, klik link verifikasi tetap berhasil (halaman verify bisa diakses kapan saja)

# FoodQCheck Mobile

<p align="center">
  <img src="./assets/readme/hero.png" width="100%" alt="FoodQCheck, aplikasi Android untuk memeriksa kualitas visual produk makanan kering UMKM dari foto">
</p>

**FoodQCheck** adalah client Android dan web untuk membantu UMKM memeriksa kualitas visual produk makanan kering dari satu foto. Pengguna dapat mengambil foto atau memilih dari galeri, melihat hasil deteksi, lalu membuka kembali riwayatnya.

> Aplikasi menampilkan hasil dari model backend sebagai alat bantu pemeriksaan visual, bukan sebagai keputusan keamanan pangan atau mutu akhir.

## Alur Deteksi

<p align="center">
  <img src="./assets/readme/detection-flow.svg" width="100%" alt="Alur FoodQCheck dari pemilihan foto, upload Cloudinary, analisis API, sampai hasil dan riwayat">
</p>

Backend dan model berada di repository terkait: [`umkm-food-quality`](https://github.com/Drenzzz/umkm-food-quality).

## Fitur

- Register, login, pengelolaan profil, penggantian password, dan penghapusan akun.
- Ambil gambar dari kamera atau galeri perangkat melalui Capacitor Camera.
- Upload gambar ke Cloudinary sebelum memanggil endpoint deteksi.
- Tampilkan label, confidence score, penjelasan hasil, dan gambar produk.
- Riwayat deteksi pengguna serta detail hasil yang dapat dibuka kembali.
- Dashboard admin untuk ringkasan deteksi, daftar data, detail hasil, dan Grad-CAM.
- Dukungan web SPA dan Android APK dari satu basis kode React.

## Stack

| Area | Teknologi |
| --- | --- |
| UI | React 19, TypeScript, Tailwind CSS |
| Interaksi | Motion, Base UI, Lucide |
| Mobile | Capacitor Android, Camera, Filesystem, Haptics |
| Build | Vite, Bun |
| Layanan | Cloudinary dan UMKM Food Quality API |

## Mulai Cepat

### Prasyarat

- Bun
- Node/Android toolchain yang diperlukan Capacitor jika membangun APK
- Backend FoodQCheck yang dapat dijangkau
- Cloudinary cloud name dan unsigned upload preset

### Jalankan untuk web lokal

```bash
cp .env.example .env
bun install
bun run dev
```

Aplikasi berjalan di `http://localhost:5173`. Pastikan backend mengizinkan origin tersebut melalui `CORS_ORIGINS`.

## Konfigurasi Environment

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
```

Pilih `VITE_API_BASE_URL` sesuai target runtime:

| Target | Nilai |
| --- | --- |
| Browser di laptop yang sama | `http://localhost:8000` |
| Android emulator | `http://10.0.2.2:8000` |
| Perangkat via `adb reverse` | `http://127.0.0.1:8000` |
| Perangkat pada Wi-Fi yang sama | `http://192.168.x.x:8000` |
| Web SPA production | `/api` |
| APK production | `https://foodqcheck.drenzzz.dev/api` |

`localhost` hanya berlaku untuk browser pada mesin yang menjalankan backend. Gunakan `10.0.2.2`, `adb reverse`, atau IP LAN untuk Android.

## Android

### Sync dan jalankan

```bash
bun run build
bun run cap:sync android
bun run cap:open:android
```

Untuk meneruskan backend lokal ke perangkat yang terhubung USB:

```bash
bun run android:reverse
```

Untuk build, sync, dan menjalankan aplikasi ke perangkat:

```bash
bun run android:run
```

### Build APK

```bash
# Debug APK untuk demo
./scripts/build-apk.sh debug

# Release APK tanpa signing
./scripts/build-apk.sh release

# Release APK signed
./scripts/build-apk.sh release /path/to/keystore.jks my-alias
```

Output tersedia di `android/app/build/outputs/apk/{debug,release}/`. Untuk memasang debug APK:

```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

Gunakan `./scripts/build-apk.sh --help` untuk detail signing.

## Web SPA

Build dengan API same-origin untuk deployment:

```bash
./scripts/build-web.sh /api
```

Hasil build berada di `dist/`. Contoh unggah ke VPS:

```bash
rsync -avz --delete dist/ foodqcheck@<VPS-IP>:/opt/foodqcheck/web/
```

Untuk target API production langsung, gunakan:

```bash
VITE_API_BASE_URL=https://foodqcheck.drenzzz.dev/api ./scripts/build-web.sh
```

## Rute Utama

| Area | Rute |
| --- | --- |
| Autentikasi | `/login`, `/register` |
| Pengguna | `/app/home`, `/app/detect`, `/app/history`, `/app/guide`, `/app/profile` |
| Hasil | `/app/result/:detectionId` |
| Admin | `/admin/dashboard`, `/admin/detections` |

## Struktur Repository

```text
umkm-food-quality-mobile/
├── src/
│   ├── pages/       # auth, pengguna, hasil, dan admin
│   ├── components/  # UI, navigasi, motion, dan guards
│   ├── layouts/     # shell aplikasi pengguna dan admin
│   └── lib/         # API client, auth, Cloudinary, dan utilitas
├── android/         # proyek native Capacitor Android
├── public/          # aset statis
├── scripts/         # build web dan APK
└── assets/readme/   # visual dokumentasi repository
```

## Perintah Berguna

```bash
bun run lint
bun run build
bun run preview
```

## Keterkaitan Backend

Aplikasi membutuhkan endpoint auth, deteksi, riwayat, dan admin dari [UMKM Food Quality API](https://github.com/Drenzzz/umkm-food-quality). Contract endpoint, hasil, dan aturan autentikasi didokumentasikan di [API contract backend](https://github.com/Drenzzz/umkm-food-quality/blob/main/docs/api_contract.md).

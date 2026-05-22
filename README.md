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

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

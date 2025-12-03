# Client - Fullstack CMS Frontend

Frontend aplikasi sistem manajemen asset dan peminjaman menggunakan React, TypeScript, dan Vite.

## Teknologi yang Digunakan

- **React 19** - Library UI
- **TypeScript** - Type safety
- **Vite** - Build tool dan dev server
- **Tailwind CSS** - Styling framework
- **Radix UI** - Komponen UI primitif
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Axios** - HTTP client
- **React Router** - Routing
- **Recharts** - Chart library
- **Lucide React** - Icons

## Fitur

- **Authentication** - Login/logout dengan JWT
- **Dashboard** - Overview sistem
- **Asset Management** - Kelola asset
- **Loan Management** - Sistem peminjaman asset
- **User Management** - Kelola pengguna
- **Profile Management** - Kelola profil pengguna
- **Fine Management** - Sistem denda

## Struktur Folder

```
src/
├── components/          # Komponen UI
│   ├── layouts/        # Layout utama (Auth, Dashboard)
│   ├── shared/         # Komponen bersama
│   └── ui/             # Komponen UI dasar (shadcn/ui)
├── features/           # Fitur aplikasi
│   ├── asset/          # Manajemen asset
│   ├── auth/           # Authentication
│   ├── dashboard/      # Dashboard
│   ├── loans/          # Peminjaman
│   ├── profile/        # Profil
│   └── user/           # Manajemen user
├── hooks/              # Custom hooks
├── lib/                # Utilities
├── pages/              # Halaman aplikasi
├── providers/          # Context providers
├── routes/             # Konfigurasi routing
└── types/              # TypeScript types
```

## Instalasi

1. Pastikan Node.js versi 18+ terinstall
2. Install dependencies:
   ```bash
   npm install
   ```

## Menjalankan Aplikasi

### Development

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173`

### Build Production

```bash
npm run build
```

### Preview Build

```bash
npm run preview
```

### Linting

```bash
npm run lint
```

## Konfigurasi

- **API Base URL**: Konfigurasi di `src/lib/axios.ts`
- **Environment Variables**: Buat file `.env` untuk konfigurasi environment-specific

## Penggunaan

1. Jalankan server backend terlebih dahulu
2. Jalankan `npm run dev`
3. Akses aplikasi di browser
4. Login dengan kredensial yang valid

## Troubleshooting

- **Port conflict**: Jika port 5173 sudah digunakan, Vite akan otomatis menggunakan port lain
- **CORS issues**: Pastikan server backend mengizinkan CORS dari origin frontend
- **API connection**: Periksa konfigurasi base URL di axios config

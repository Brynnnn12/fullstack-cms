# Fullstack CMS - Sistem Manajemen Asset

Sistem manajemen asset berbasis web yang lengkap untuk mengelola inventaris, peminjaman, dan pengembalian aset dengan fitur autentikasi berbasis role dan sistem denda otomatis.

## 📋 Daftar Isi

- [Tentang Proyek](#-tentang-proyek)
- [Arsitektur](#-arsitektur)
- [Teknologi](#-teknologi)
- [Fitur Utama](#-fitur-utama)
- [Persyaratan Sistem](#-persyaratan-sistem)
- [Instalasi](#-instalasi)
- [Menjalankan Aplikasi](#-menjalankan-aplikasi)
- [Struktur Proyek](#-struktur-proyek)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Kontribusi](#-kontribusi)
- [Lisensi](#-lisensi)

## 🎯 Tentang Proyek

Fullstack CMS adalah aplikasi web modern untuk manajemen asset yang dibangun dengan arsitektur fullstack. Sistem ini memungkinkan organisasi untuk melacak, meminjamkan, dan mengelola asset dengan efisien melalui interface yang user-friendly.

### Tujuan Utama

- **Manajemen Asset Terpusat**: Sistem terpusat untuk melacak semua asset organisasi
- **Sistem Peminjaman Efisien**: Proses peminjaman dan pengembalian yang terstruktur
- **Autentikasi & Otorisasi**: Keamanan berbasis role untuk mengontrol akses
- **Sistem Denda Otomatis**: Penegakan aturan dengan sistem denda yang adil
- **Dashboard Analytics**: Monitoring dan reporting real-time

## 🏗 Arsitektur

Proyek ini menggunakan arsitektur **Client-Server** dengan separation of concerns yang jelas:

```
┌─────────────────┐    HTTP/HTTPS    ┌─────────────────┐
│   Frontend      │◄────────────────►│   Backend       │
│   (React SPA)   │                  │   (Express API) │
└─────────────────┘                  └─────────────────┘
         │                                   │
         └───────────────────────────────────┼─────────────────┐
                                             │                 │
                                   ┌─────────▼─────────┐ ┌─────▼─────┐
                                   │   Database       │ │   Prisma  │
                                   │   (MariaDB)      │ │   ORM      │
                                   └─────────────────┘ └───────────┘
```

## 🛠 Teknologi

### Frontend (Client)

- **React 19** - Library UI modern dengan hooks dan concurrent features
- **TypeScript** - Type safety untuk JavaScript
- **Vite** - Build tool cepat dengan HMR
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Komponen UI primitif yang accessible
- **React Hook Form** - Form handling dengan performa tinggi
- **Zod** - Schema validation untuk forms
- **Axios** - HTTP client dengan interceptors
- **React Router** - Client-side routing
- **Recharts** - Library charting untuk dashboard
- **Lucide React** - Icon library yang konsisten

### Backend (Server)

- **Node.js** - Runtime JavaScript server-side
- **Express.js** - Framework web minimalis dan fleksibel
- **TypeScript** - Type safety untuk backend
- **Prisma** - ORM modern dengan type safety
- **MariaDB/MySQL** - Database relasional
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **Zod** - API input validation
- **CORS** - Cross-origin resource sharing
- **express-async-handler** - Error handling middleware

### Development Tools

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Nodemon** - Auto-restart development server
- **tsx** - TypeScript execution
- **Vite Dev Server** - Frontend development server

## 🚀 Fitur Utama

### 👤 Manajemen Pengguna

- **Autentikasi JWT**: Login/logout dengan token-based authentication
- **Role-based Access Control**: Sistem role untuk hak akses berbeda
- **Manajemen Profil**: Update informasi personal dan departemen
- **Multi-level Users**: Admin, Manager, Staff dengan permissions berbeda

### 📦 Manajemen Asset

- **CRUD Operations**: Create, Read, Update, Delete asset
- **Asset Categories**: Kategorisasi asset berdasarkan tipe
- **Search & Filter**: Pencarian advanced dengan multiple filters
- **Asset Status Tracking**: Available, Borrowed, Maintenance, Lost
- **Asset History**: Log lengkap perubahan status asset

### 🔄 Sistem Peminjaman

- **Loan Requests**: Sistem permintaan peminjaman
- **Approval Workflow**: Proses approval untuk peminjaman
- **Due Date Management**: Tracking tanggal pengembalian
- **Overdue Alerts**: Notifikasi otomatis untuk peminjaman terlambat
- **Return Process**: Validasi pengembalian dengan kondisi asset

### 💰 Sistem Denda

- **Automatic Calculation**: Denda berdasarkan hari keterlambatan
- **Fine Rates**: Konfigurasi tarif denda per hari
- **Payment Tracking**: Status pembayaran denda
- **Fine Waivers**: Sistem pemutihan denda untuk kasus khusus
- **Fine History**: Riwayat lengkap denda per user

### 📊 Dashboard & Analytics

- **Real-time Metrics**: Statistik asset, peminjaman, denda
- **Charts & Graphs**: Visualisasi data dengan Recharts
- **Export Reports**: Export data ke CSV/PDF
- **User Activity Logs**: Tracking aktivitas pengguna
- **System Health Monitoring**: Status sistem dan performa

## 💻 Persyaratan Sistem

### Minimum Requirements

- **Node.js** >= 18.0.0
- **npm** >= 8.0.0 atau **yarn** >= 1.22.0
- **MariaDB** >= 10.5.0 atau **MySQL** >= 8.0.0
- **Git** >= 2.30.0
- **RAM** >= 4GB
- **Storage** >= 500MB free space

### Recommended

- **Node.js** >= 20.0.0
- **npm** >= 10.0.0
- **MariaDB** >= 11.0.0
- **RAM** >= 8GB
- **Modern Browser** (Chrome, Firefox, Safari, Edge)

## 📦 Instalasi

### 1. Clone Repository

```bash
git clone <repository-url>
cd fullstack-cms
```

### 2. Setup Backend

```bash
cd server
npm install
```

### 3. Setup Frontend

```bash
cd ../client
npm install
```

### 4. Setup Database

```bash
# Pastikan MariaDB/MySQL sudah running
# Buat database baru
CREATE DATABASE asset_management;

# Jalankan migration dan seed
cd ../server
npx prisma migrate dev
npm run seed
```

### 5. Konfigurasi Environment

Buat file `.env` di folder `server`:

```env
DATABASE_URL="mysql://username:password@localhost:3306/asset_management"
JWT_SECRET="your-super-secret-jwt-key"
PORT=3000
NODE_ENV=development
```

## 🚀 Menjalankan Aplikasi

### Development Mode

1. **Start Backend** (Terminal 1):

   ```bash
   cd server
   npm run dev
   ```

   Server akan berjalan di `http://localhost:3000`

2. **Start Frontend** (Terminal 2):
   ```bash
   cd client
   npm run dev
   ```
   Frontend akan berjalan di `http://localhost:5173`

### Production Build

1. **Build Frontend**:

   ```bash
   cd client
   npm run build
   ```

2. **Build Backend**:
   ```bash
   cd server
   npm run build
   npm start
   ```

## 📁 Struktur Proyek

```
fullstack-cms/
├── client/                     # Frontend React Application
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── layouts/      # Page layouts
│   │   │   ├── shared/       # Shared components
│   │   │   └── ui/           # Base UI components (shadcn/ui)
│   │   ├── features/         # Feature-based modules
│   │   │   ├── asset/        # Asset management
│   │   │   ├── auth/         # Authentication
│   │   │   ├── dashboard/    # Dashboard
│   │   │   ├── loans/        # Loan management
│   │   │   ├── profile/      # User profile
│   │   │   └── user/         # User management
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utilities & configurations
│   │   ├── pages/            # Page components
│   │   ├── providers/        # React context providers
│   │   ├── routes/           # Routing configuration
│   │   └── types/            # TypeScript type definitions
│   ├── package.json
│   └── README.md
├── server/                     # Backend Express Application
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   ├── seed.ts           # Database seeding
│   │   └── migrations/       # Database migrations
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   ├── controllers/      # Route controllers
│   │   ├── dtos/             # Data transfer objects
│   │   ├── interfaces/       # TypeScript interfaces
│   │   ├── middlewares/      # Express middlewares
│   │   ├── routes/           # API routes
│   │   ├── utils/            # Utility functions
│   │   └── validate/         # Validation schemas
│   ├── package.json
│   └── README.md
└── README.md                  # This file
```

## 📚 API Documentation

API documentation lengkap tersedia di `server/docs/api.md`. Dokumentasi mencakup:

- **Authentication Endpoints**: Login, register, refresh token
- **Asset Endpoints**: CRUD operations untuk asset
- **Loan Endpoints**: Peminjaman dan pengembalian
- **User Endpoints**: Manajemen pengguna
- **Fine Endpoints**: Sistem denda
- **Error Handling**: Response format dan error codes

## 🗄 Database Schema

Database menggunakan **MariaDB/MySQL** dengan schema yang didefinisikan di `server/prisma/schema.prisma`. Model utama:

- **User**: Informasi pengguna dan autentikasi
- **Profile**: Detail profil pengguna
- **UserRole**: Sistem role-based access
- **Asset**: Data asset dan inventaris
- **Loan**: Record peminjaman
- **Fine**: Sistem denda dan pembayaran

## 🧪 Testing

### Backend Testing

```bash
cd server
npm test
```

### Frontend Testing

```bash
cd client
npm run test
```

## 🚢 Deployment

### Environment Setup

1. Setup production database
2. Configure environment variables
3. Build applications untuk production
4. Setup reverse proxy (nginx/apache)
5. Configure SSL certificates

### Docker Deployment (Optional)

```dockerfile
# Dockerfile untuk backend
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Kontribusi

Kami menerima kontribusi dari komunitas! Silakan ikuti langkah berikut:

1. Fork repository ini
2. Buat branch fitur baru (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

### Panduan Kontribusi

- Ikuti ESLint dan Prettier configuration
- Tulis test untuk fitur baru
- Update dokumentasi jika diperlukan
- Gunakan conventional commits
- Pastikan code coverage tetap tinggi

## 📄 Lisensi

Distributed under the MIT License. See `LICENSE` for more information.

## 📞 Support

Jika ada pertanyaan atau masalah:

- Buat issue di repository ini
- Hubungi tim development
- Cek dokumentasi API untuk technical details

---

**Catatan**: Pastikan untuk tidak commit file `.env` ke repository karena berisi informasi sensitif. File tersebut sudah di-ignore oleh `.gitignore`.</content>
<parameter name="filePath">d:\Projek\fullstack-cms\readme.md

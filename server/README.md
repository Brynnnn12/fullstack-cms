# Sistem Manajemen Aset

Sistem manajemen aset berbasis web yang lengkap untuk mengelola inventaris, peminjaman, dan pengembalian aset dengan fitur autentikasi berbasis role dan sistem denda otomatis.

## 📋 Daftar Isi

- [Fitur Utama](#-fitur-utama)
- [Teknologi](#-teknologi)
- [Persyaratan Sistem](#-persyaratan-sistem)
- [Instalasi](#-instalasi)
- [Konfigurasi](#-konfigurasi)
- [Menjalankan Aplikasi](#-menjalankan-aplikasi)
- [API Endpoints](#-api-endpoints)
- [Struktur Database](#-struktur-database)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Kontribusi](#-kontribusi)
- [Lisensi](#-lisensi)

## 🚀 Fitur Utama

### 👤 Manajemen Pengguna

- **Autentikasi JWT** - Login dan registrasi dengan token JWT
- **Role-based Access Control** - Sistem role untuk mengatur hak akses
- **Manajemen Profil** - Update informasi profil pengguna

### 📦 Manajemen Aset

- **CRUD Aset** - Tambah, baca, update, dan hapus data aset
- **Pencarian & Filter** - Cari aset berdasarkan nama, kode, atau status
- **Pagination** - Sistem pagination untuk performa optimal
- **Validasi Data** - Validasi input menggunakan Zod schema

### 🔄 Sistem Peminjaman

- **Peminjaman Aset** - Sistem peminjaman dengan tanggal otomatis
- **Tracking Status** - Monitoring status peminjaman (ongoing, returned, overdue)
- **Pengembalian** - Proses pengembalian dengan validasi
- **Riwayat Peminjaman** - Log lengkap semua aktivitas peminjaman

### 💰 Sistem Denda

- **Perhitungan Otomatis** - Denda dihitung berdasarkan hari keterlambatan
- **Pembayaran Denda** - Sistem pembayaran dengan tracking
- **Pemutihan Denda** - Fitur untuk membebaskan denda
- **Status Denda** - Tracking status (unpaid, paid, waived)

## 🛠 Teknologi

### Backend

- **Node.js** - Runtime JavaScript untuk server
- **Express.js** - Framework web untuk Node.js
- **TypeScript** - Superset JavaScript dengan type safety
- **Prisma** - ORM untuk database dengan type safety
- **MariaDB** - Database relasional

### Validasi & Keamanan

- **Zod** - Schema validation untuk input
- **JWT** - JSON Web Tokens untuk autentikasi
- **bcrypt** - Hashing password
- **express-async-handler** - Error handling untuk async routes

### Development Tools

- **Nodemon** - Auto-restart server saat development
- **ESLint** - Linting kode
- **Prettier** - Code formatting
- **TypeScript Compiler** - Compiler TypeScript

## 💻 Persyaratan Sistem

- **Node.js** >= 18.0.0
- **npm** >= 8.0.0 atau **yarn** >= 1.22.0
- **MariaDB** >= 10.5.0 atau **MySQL** >= 8.0.0
- **Git** >= 2.30.0

## 📦 Instalasi

### 1. Clone Repository

```bash
git clone <repository-url>
cd server
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database

```bash
# Pastikan MariaDB/MySQL sudah terinstall dan running
# Buat database baru
CREATE DATABASE asset_management;
```

### 4. Konfigurasi Environment

Lihat bagian [Konfigurasi](#-konfigurasi) untuk detail setup environment.

### 5. Setup Prisma

```bash
# Generate Prisma client
npx prisma generate

# Jalankan migration
npx prisma migrate dev

# (Opsional) Seed database dengan data awal
npx prisma db seed
```

## ⚙️ Konfigurasi

### File Environment (.env)

Buat file `.env` di root directory dengan konfigurasi berikut:

```env
# Database Configuration
DATABASE_URL="mysql://username:password@localhost:3306/asset_management"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"

# Server Configuration
PORT=3000
NODE_ENV="development"

# CORS Configuration (opsional)
CORS_ORIGIN="http://localhost:3000"
```

### Variabel Environment Detail

| Variable         | Deskripsi                   | Default       | Wajib |
| ---------------- | --------------------------- | ------------- | ----- |
| `DATABASE_URL`   | URL koneksi database Prisma | -             | ✅    |
| `JWT_SECRET`     | Secret key untuk JWT token  | -             | ✅    |
| `JWT_EXPIRES_IN` | Waktu kadaluarsa JWT token  | `7d`          | ❌    |
| `PORT`           | Port server Express         | `3000`        | ❌    |
| `NODE_ENV`       | Environment mode            | `development` | ❌    |
| `CORS_ORIGIN`    | Origin untuk CORS           | `*`           | ❌    |

## ▶️ Menjalankan Aplikasi

### Development Mode

```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000` dengan auto-restart saat ada perubahan.

### Production Mode

```bash
npm run build
npm start
```

### Build Only

```bash
npm run build
```

## 📡 API Endpoints

### Autentikasi

```
POST   /api/auth/register     - Registrasi pengguna baru
POST   /api/auth/login        - Login pengguna
GET    /api/auth/me           - Mendapatkan data pengguna saat ini
PUT    /api/auth/profile      - Update profil pengguna
```

### Aset

```
GET    /api/assets            - Mendapatkan semua aset (dengan pagination)
GET    /api/assets/:id        - Mendapatkan detail aset
POST   /api/assets            - Membuat aset baru
PUT    /api/assets/:id        - Update aset
DELETE /api/assets/:id        - Hapus aset
```

### Peminjaman

```
GET    /api/loans             - Mendapatkan semua peminjaman
GET    /api/loans/:id         - Mendapatkan detail peminjaman
POST   /api/loans             - Membuat peminjaman baru
PUT    /api/loans/:id         - Update peminjaman
DELETE /api/loans/:id         - Hapus peminjaman
```

### Denda

```
GET    /api/fines             - Mendapatkan semua denda
GET    /api/fines/:id         - Mendapatkan detail denda
POST   /api/fines             - Membuat denda baru
PUT    /api/fines/:id/details - Update detail denda
PUT    /api/fines/:id/pay     - Bayar denda
PUT    /api/fines/:id/waive   - Bebaskan denda
DELETE /api/fines/:id         - Hapus denda
```

### Response Format

Semua API menggunakan format response standar:

**Success Response:**

```json
{
  "success": true,
  "message": "Operasi berhasil",
  "data": { ... },
  "meta": { ... } // untuk pagination
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Pesan error",
  "errors": { ... } // detail error validation
}
```

## 🗄️ Struktur Database

### Tabel Utama

#### Users

- `id` - Primary key
- `email` - Email unik pengguna
- `password` - Password hash
- `createdAt` - Tanggal dibuat
- `updatedAt` - Tanggal diupdate

#### Profiles

- `id` - Primary key
- `userId` - Foreign key ke Users
- `fullName` - Nama lengkap
- `phone` - Nomor telepon
- `department` - Departemen
- `position` - Jabatan

#### Roles

- `id` - Primary key
- `name` - Nama role (admin, user, etc.)
- `description` - Deskripsi role

#### UserRoles

- `id` - Primary key
- `userId` - Foreign key ke Users
- `roleId` - Foreign key ke Roles

#### Assets

- `id` - Primary key
- `name` - Nama aset
- `code` - Kode unik aset
- `description` - Deskripsi aset
- `category` - Kategori aset
- `status` - Status (available, borrowed, maintenance, lost)
- `location` - Lokasi penyimpanan
- `purchaseDate` - Tanggal pembelian
- `purchasePrice` - Harga pembelian
- `createdAt` - Tanggal dibuat
- `updatedAt` - Tanggal diupdate

#### Loans

- `id` - Primary key
- `assetId` - Foreign key ke Assets
- `userId` - Foreign key ke Users
- `borrowDate` - Tanggal peminjaman
- `dueDate` - Tanggal jatuh tempo
- `returnDate` - Tanggal pengembalian
- `status` - Status (ongoing, returned, overdue)
- `notes` - Catatan peminjaman
- `createdAt` - Tanggal dibuat
- `updatedAt` - Tanggal diupdate

#### Fines

- `id` - Primary key
- `loanId` - Foreign key ke Loans
- `amount` - Jumlah denda
- `reason` - Alasan denda
- `status` - Status (unpaid, paid, waived)
- `paidAt` - Tanggal pembayaran
- `waivedAt` - Tanggal pemutihan
- `createdAt` - Tanggal dibuat
- `updatedAt` - Tanggal diupdate

## 🧪 Testing

### Menjalankan Test

```bash
# Jalankan semua test
npm test

# Jalankan test dengan coverage
npm run test:coverage

# Jalankan test dalam mode watch
npm run test:watch
```

### Test Structure

```
tests/
├── unit/          # Unit tests
├── integration/   # Integration tests
├── e2e/          # End-to-end tests
└── fixtures/     # Test data fixtures
```

## 🚀 Deployment

### Environment Variables untuk Production

```env
NODE_ENV=production
DATABASE_URL="mysql://user:pass@prod-host:3306/asset_management"
JWT_SECRET="your-production-jwt-secret"
CORS_ORIGIN="https://yourdomain.com"
```

### Build untuk Production

```bash
npm run build
npm start
```

### Menggunakan PM2 (Production Process Manager)

```bash
npm install -g pm2
pm2 start dist/main.js --name "asset-management-api"
```

### Docker Deployment

```dockerfile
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

## 📄 Lisensi

Distributed under the MIT License. See `LICENSE` for more information.

## 📞 Support

Jika ada pertanyaan atau masalah, silakan buat issue di repository ini atau hubungi tim development.

---

**Catatan:** Pastikan untuk tidak commit file `.env` ke repository karena berisi informasi sensitif. File tersebut sudah di-ignore oleh `.gitignore`.

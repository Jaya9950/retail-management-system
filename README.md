# Retail Management System

Aplikasi manajemen retail berbasis web untuk membantu pengelolaan produk, supplier, pembelian, penjualan, stok, dan laporan operasional toko.

## Fitur Utama

- **Dashboard** — Ringkasan informasi dan aktivitas stok.
- **Kategori** — Pengelolaan kategori produk.
- **Produk** — CRUD produk, pencarian, filter, dan pagination.
- **Supplier** — Pengelolaan data supplier.
- **Pembelian** — Pencatatan pembelian dan penambahan stok otomatis.
- **Penjualan / Kasir** — Transaksi penjualan, keranjang, pembayaran, dan kembalian.
- **Riwayat Penjualan** — Melihat detail dan mencetak transaksi.
- **Stok Masuk dan Keluar** — Pencatatan pergerakan stok.
- **Laporan** — Ringkasan penjualan, pembelian, dan laba kotor.
- **Pengaturan** — Halaman pengaturan aplikasi.

## Teknologi

### Backend
- PHP 8.4
- Laravel 13
- Laravel Sanctum
- MySQL
- REST API

### Frontend
- React
- Vite
- Tailwind CSS
- JavaScript

### Development Tools
- Laragon
- Composer
- Node.js dan npm
- Git dan GitHub
- Postman

## Struktur Repository

```text
retail-management-system/
├── backend/
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── ...
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
└── README.md
```

## Persyaratan Sistem

Pastikan perangkat sudah memiliki:
- PHP 8.4 atau versi yang kompatibel dengan Laravel 13.
- Composer.
- Node.js dan npm.
- MySQL.
- Git.

## Instalasi

### 1. Clone Repository

```bash
git clone https://github.com/Jaya9950/retail-management-system.git
cd retail-management-system
```

### 2. Konfigurasi Backend

```bash
cd backend
composer install
```

Salin `.env.example` menjadi `.env`, kemudian sesuaikan konfigurasi database:

```env
APP_NAME="Retail Management System"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=retail_management
DB_USERNAME=root
DB_PASSWORD=
```

Buat database `retail_management` melalui MySQL, kemudian jalankan:

```bash
php artisan key:generate
php artisan migrate
php artisan storage:link
```

### 3. Menjalankan Backend

Dari folder `backend`:

```bash
php artisan serve
```

Backend berjalan di:

`http://127.0.0.1:8000`

### 4. Konfigurasi Frontend

Buka terminal baru:

```bash
cd frontend
npm install
```

### 5. Menjalankan Frontend

```bash
npm run dev
```

Frontend berjalan di:

`http://localhost:5173`

## Production Build

Untuk membuat build frontend:

```bash
cd frontend
npm run build
```

Hasil build tersedia di folder `frontend/dist`.

## Pengujian

Pemeriksaan yang telah dilakukan selama pengembangan:

- Pengujian CRUD dan validasi data.
- Pengujian transaksi pembelian dan penjualan.
- Pengujian perubahan stok dan rollback transaksi gagal.
- Pemeriksaan endpoint REST API.
- Pengujian tampilan responsif desktop dan mobile.
- Pemeriksaan browser Console dan Network.
- Production build menggunakan Vite.

## Pengembangan

Proyek dikembangkan menggunakan Git dengan pemisahan branch fitur sebelum perubahan digabungkan ke branch utama.

## Author

**Anggi Syahputra Jaya**

GitHub: [@Jaya9950](https://github.com/Jaya9950)
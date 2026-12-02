# Point of Sales (POS) — Laravel, Inertia & React

Aplikasi **Point of Sales (POS)** modern berbasis web yang dibangun menggunakan **Laravel 13**, **Inertia.js**, **React (TypeScript)**, dan **PostgreSQL**. Dirancang untuk operasional kasir yang cepat dan responsif, dilengkapi dukungan **QRIS Dinamis (DANA Bisnis)** dengan kalkulasi CRC-16 otomatis, konversi multi-mata uang real-time, manajemen inventaris, serta keamanan akun berbasis 2FA dan Passkeys.

---

## ✨ Fitur Utama

### 🛒 Terminal Kasir (POS Checkout)

- **Katalog Interaktif & Filter Cepat:** Pencarian produk instan dan filter berdasarkan kategori dengan status ketersediaan stok real-time.
- **Manajemen Keranjang & Pajak:** Perhitungan subtotal otomatis, dukungan pajak inklusif (_tax included_) maupun eksklusif (_tax excluded_), serta catatan transaksi.
- **Multi-Metode Pembayaran:**
    - **Cash & Card:** Perhitungan uang tunai diterima (_cash tendered_) dan kembalian otomatis.
    - **QRIS Dinamis (DANA Bisnis):** Mengonversi string QRIS statis merchant menjadi QRIS dinamis dengan nominal transaksi terkunci dan checksum **CRC-16/CCITT-FALSE** yang valid. Dilengkapi modal pembayaran dengan _countdown timer_, _auto-expire_, pembatalan transaksi tanpa memotong stok, serta konfirmasi pelunasan yang memotong stok secara atomik (`lockForUpdate`).
- **Struk Digital & Cetak:** Halaman struk transaksi (`/receipt/{id}`) yang siap cetak dengan nomor order terformat otomatis.

### 📊 Dashboard & Riwayat Penjualan (Sales History)

- **Ringkasan KPI Real-Time:** Statistik pendapatan, jumlah transaksi lunas, dan daftar transaksi terbaru langsung di halaman utama.
- **Pelacakan Status Transaksi Komprehensif:** Mendukung status `Completed`, `Pending`, `Cancelled`, `Expired`, dan `Voided` dengan indikator visual yang jelas.
- **Filter & Pencarian Lanjutan:** Filter riwayat penjualan berdasarkan rentang waktu (_Today_, _This Week_, _This Month_, _All Time_), status transaksi, maupun kata kunci (ID Order, nama kasir, nama produk).
- **Inspeksi Detail & Void:** Modal detail transaksi untuk memeriksa rincian item, metode pembayaran, hingga pembatalan (_void_) order selesai.

### 📦 Manajemen Produk & Kategori

- **CRUD Produk & Kategori Lengkap:** Pengelolaan katalog beserta upload gambar produk ke penyimpanan publik (`/storage/products`), status aktif/nonaktif di layar kasir, serta statistik stok.
- **Konversi Mata Uang Otomatis:** Input harga produk secara otomatis menyesuaikan kurs dan aturan desimal mata uang yang sedang aktif sebelum disimpan ke basis data utama.

### ⚙️ Pengaturan Toko & Akun Terpadu

- **Store Settings:** Konfigurasi identitas toko, awalan nomor order (_order prefix_), tarif pajak, mata uang dasar & kurs konversi, serta pengaturan kode statis QRIS DANA Bisnis dan batas waktu kedaluwarsa QR.
- **Unified Account Settings:** Halaman pengaturan profil satu pintu tanpa perpindahan tab yang mencakup:
    - Pembaruan informasi profil (Nama & Email).
    - Pengaturan tema antarmuka (_Light_, _Dark_, dan _System_).
    - Pembaruan kata sandi dengan aturan validasi kuat.
    - **Two-Factor Authentication (2FA)** opsional berbasis aplikasi autentikator.
    - **WebAuthn Passkeys** untuk login biometrik/perangkat tanpa kata sandi.
    - Proteksi penghapusan akun yang mencegah penghapusan user apabila masih memiliki relasi riwayat transaksi penjualan.

---

## 🛠️ Tech Stack

| Lapisan                 | Teknologi                                                   |
| :---------------------- | :---------------------------------------------------------- |
| **Backend**             | PHP 8.4+, Laravel 13, Laravel Fortify, Laravel Wayfinder    |
| **Frontend**            | React 19, TypeScript, Inertia.js                            |
| **Styling & UI**        | Tailwind CSS v4, Radix UI / Shadcn UI, Lucide Icons, Sonner |
| **Database**            | PostgreSQL                                                  |
| **Utilitas Pembayaran** | Custom `DynamicQrisService` (EMVCo QRIS + CRC-16), `qrcode` |

---

## 📋 Prasyarat Sistem

Pastikan lingkungan pengembangan lokal Anda telah terpasang:

- **PHP >= 8.4** (ekstensi `pdo_pgsql`, `gd` / `imagick`, `mbstring`, `openssl`)
- **Composer**
- **Node.js >= 20** & **NPM**
- **PostgreSQL**
- **Laravel Herd** / Laragon / Valet (opsional)

---

## 🚀 Panduan Instalasi

1. **Clone repositori ini**
    ```bash
    git clone [https://github.com/username/point-of-sales-laravel-inertia.git](https://github.com/username/point-of-sales-laravel-inertia.git)
    cd point-of-sales-laravel-inertia
    ```


2. **Instal dependensi PHP dan JavaScript**

    ```bash
    composer install
    npm install

    ```

3. **Salin file konfigurasi `.env` dan generate application key**

    ```bash
    cp .env.example .env
    php artisan key:generate

    ```

4. **Konfigurasi database PostgreSQL dan URL aplikasi di `.env**`Pastikan`APP_URL` sama persis dengan domain yang diakses di browser agar fitur WebAuthn Passkeys berjalan normal:

    ```env
    APP_NAME="POS System"
    APP_URL=http://localhost:8000

    DB_CONNECTION=pgsql
    DB_HOST=127.0.0.1
    DB_PORT=5432
    DB_DATABASE=db_pos_laravel_inertia
    DB_USERNAME=postgres
    DB_PASSWORD=your_password

    ```

5. **Jalankan migrasi database & buat symbolic link storage**

    ```bash
    php artisan migrate
    php artisan storage:link

    ```

6. **Periksa konfigurasi `php.ini` (Khusus Windows / Laravel Herd)**
   Pastikan direktori sementara upload dapat ditulis dan batas ukuran file mencukupi untuk upload foto produk:

    ```ini
    file_uploads = On
    upload_tmp_dir = "C:/Users/<USER_ANDA>/AppData/Local/Temp"
    upload_max_filesize = 10M
    post_max_size = 12M

    ```

7. **Jalankan server pengembangan**
   Buka dua terminal terpisah untuk menjalankan backend Laravel dan bundler Vite:

    ```bash
    # Terminal 1
    php artisan serve

    # Terminal 2
    npm run dev

    ```

Akses aplikasi melalui browser di `http://localhost:8000`.

---

## 📁 Struktur Direktori Utama

```text
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Settings/           # ProfileController & SecurityController
│   │   │   ├── CategoryController.php
│   │   │   ├── CheckoutController.php
│   │   │   ├── DashboardController.php
│   │   │   ├── ProductController.php
│   │   │   ├── SaleController.php
│   │   │   └── StoreSettingController.php
│   │   └── Requests/               # FormRequest validasi produk, kategori & settings
│   ├── Models/                     # User, Product, Category, Sale, SaleItem, StoreSetting
│   └── Services/
│       └── DynamicQrisService.php  # Generator QRIS dinamis & checksum CRC-16
├── resources/
│   └── js/
│       ├── components/
│       │   ├── dashboard/          # Kartu KPI & RecentTransactions
│       │   ├── pos/                # Keranjang kasir & QrisPaymentModal
│       │   ├── product/            # Tabel, filter & modal form produk
│       │   └── sales/              # Tabel riwayat penjualan & SaleDetailModal
│       ├── hooks/
│       │   └── use-currency.ts     # Hook format & konversi multi-mata uang
│       └── pages/                  # Halaman Inertia (Dashboard, POS, Sales, Products, Settings)
└── routes/
    ├── web.php                     # Route utama POS, produk, transaksi & struk
    └── settings.php                # Route pengaturan akun terpadu

```

---

## 📄 Lisensi

Proyek ini dirilis di bawah lisensi [MIT](https://www.google.com/search?q=LICENSE).

```

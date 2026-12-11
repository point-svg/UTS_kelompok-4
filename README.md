# KosControl — Smart Boarding House Management

Aplikasi web full-stack responsif untuk mengelola operasional rumah kos secara digital bagi **Pemilik (Owner)**, **Pengelola (Admin)**, dan **Penghuni (Tenant)**. Proyek ini dikembangkan untuk memenuhi penilaian UTS mata kuliah **Pemrograman Berbasis Platform (Pertemuan 1–8)**.

---

## 1. Deskripsi Aplikasi

**KosControl** menyatukan pengelolaan kamar kos, pencatatan penghuni, penagihan sewa bulanan, verifikasi bukti transfer manual, pencatatan pengeluaran operasional, pengaduan fasilitas, hingga papan pengumuman dalam satu sistem berbasis web yang responsif untuk Desktop, Tablet, maupun Smartphone.

## 2. Tujuan Proyek

1. Memudahkan pengelolaan data kamar dan ketersediaan unit secara real-time.
2. Mempermudah pencatatan data penghuni beserta riwayat sewanya.
3. Mengelola tagihan bulanan dan verifikasi pembayaran sewa secara terstruktur.
4. Memantau arus pemasukan, pengeluaran, dan saldo bersih properti kos.
5. Mengelola laporan pengaduan fasilitas dari penghuni dengan status penanganan yang jelas.
6. Menyampaikan pengumuman kos secara terarah berdasarkan role penerima.
7. Menyediakan dashboard dinamis berbasis database untuk Owner, Admin, dan Penghuni.

## 3. Teknologi yang Digunakan

- **Frontend**: React 18, Vite 6, React Router DOM, Lucide React Icons, HTML5 Semantik, CSS3 Eksternal (CSS Variables, Flexbox, CSS Grid, Mobile-First Media Queries), Fetch API.
- **Backend**: Node.js, Express.js, CORS, Multer (upload gambar), JSON Web Token (`jsonwebtoken`), `bcryptjs`.
- **Database**: MongoDB Atlas & Mongoose ODM (`timestamps: true`, validasi schema, relasi `ObjectId`).
- **Tooling Monorepo**: NPM, `concurrently`, `dotenv`, `nodemon`, Git.

## 4. Fitur Aplikasi

- **Authentication & RBAC (3 Role)**: Login JWT, proteksi route frontend & backend, hashing password, serta isolasi data penghuni.
- **Dashboard Owner**: Statistik bisnis real-time dari database (properti, kamar terisi/kosong/maintenance, okupansi, penghuni aktif, pendapatan bulan ini, tagihan belum lunas, grafik 6 bulan pemasukan vs pengeluaran, aktivitas terbaru).
- **Manajemen Properti (Owner)**: CRUD gedung/properti kos beserta fasilitas umum dan kontak pengelola.
- **Manajemen Kamar (Entitas CRUD Utama UTS)**: CRUD lengkap (`GET`, `GET/:id`, `POST`, `PUT`, `DELETE`), pencarian, filter status & tipe kamar, sorting, pagination, serta toggle tampilan Tabel/Kartu (preferensi tersimpan di `localStorage`).
- **Manajemen Penghuni**: CRUD penghuni, penugasan kamar otomatis memperbarui status kamar, opsi pembuatan akun login penghuni, dan pencatatan riwayat sewa (`rentalHistory`).
- **Manajemen Pembayaran**: Pembuatan tagihan tunggal atau massal (`bulkGenerate`), unggah bukti transfer manual oleh penghuni, dan verifikasi (`Lunas` / `Ditolak`) oleh Admin/Owner. *(Catatan akademik: menggunakan pencatatan manual dan upload bukti transfer, tidak terhubung ke payment gateway sungguhan).*
- **Manajemen Keuangan**: Catatan pengeluaran operasional per kategori, ringkasan pemasukan vs pengeluaran, filter bulan/kategori, dan grafik pendapatan.
- **Pengaduan & Pengumuman**: Pelaporan keluhan penghuni dengan foto pendukung dan pembaruan status penanganan, serta papan pengumuman berbasis target role.
- **Dashboard Tenant (Smartphone-First)**: Sapaan personal, info kamar saya, tagihan bulan ini, tombol cepat Bayar & Lapor, pengumuman terbaru, dan navigasi bawah (Bottom Navigation) di layar mobile.

## 5. Struktur Folder

Lihat detail lengkap pada [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md).

```text
koscontrol/
├── client/                  # Frontend React + Vite (Port 5173)
├── server/                  # Backend Express + Mongoose (Port 5000)
├── docs/                    # Dokumentasi API, Schema DB, Testing, & Pemetaan UTS
├── .env.example             # Template variabel environment
├── .gitignore
├── package.json             # Script monorepo (dev, install:all, seed, build)
├── PROJECT_STRUCTURE.md
├── README.md
└── run.bat                  # Script launcher Windows 11
```

## 6. Persyaratan Instalasi

- **Node.js** versi 18+ atau LTS (disertai NPM).
- **Akun MongoDB Atlas** (gratis M0 Sandbox) untuk menyimpan database utama.
- **Git** dan **VS Code** (atau editor kode lainnya).

## 7. Cara Install

Buka terminal di root folder proyek (`koscontrol` / workspace proyek) lalu jalankan:

```bash
npm run install:all
```

Perintah tersebut akan menginstal dependency untuk root (`concurrently`), `client/`, dan `server/` secara berurutan.

## 8. Cara Konfigurasi MongoDB Atlas

1. Masuk ke [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) dan buat Cluster gratis (M0).
2. Pada menu **Database Access**, buat user database beserta password-nya.
3. Pada menu **Network Access**, tambahkan IP Anda saat ini (atau `0.0.0.0/0` khusus untuk demonstrasi lokal).
4. Klik **Connect > Drivers** pada cluster Anda dan salin connection string berformat:
   `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/koscontrol?retryWrites=true&w=majority`

## 9. Cara Membuat File `.env`

Salin `.env.example` menjadi `.env` di root folder proyek:

```powershell
copy .env.example .env
```

Kemudian buka file `.env` secara lokal dan isi nilainya:

```env
PORT=5000
MONGODB_URI=mongodb+srv://username_anda:password_anda@cluster.mongodb.net/koscontrol?retryWrites=true&w=majority
JWT_SECRET=ganti_dengan_string_rahasia_yang_panjang_dan_acak
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> **Penting:** Jangan pernah meng-commit file `.env` ke GitHub. File `.gitignore` sudah dikonfigurasi untuk mengecualikan `.env` dan `node_modules/`.

## 10. Cara Seed Database (Data Demonstrasi)

Setelah `.env` terisi dengan `MONGODB_URI` yang valid, jalankan perintah berikut sekali saja untuk mengisi data demonstrasi:

```bash
npm run seed
```

Seeder akan membuat 1 properti, 14 kamar, 8 penghuni, data pembayaran 3 bulan, pengeluaran operasional, pengaduan, pengumuman, dan akun demo untuk 3 role.

## 11. Cara Menjalankan Aplikasi

### Opsi A — Melalui Terminal VS Code
```bash
npm run dev
```

### Opsi B — Melalui File `run.bat` (Windows 11)
Klik dua kali file `run.bat` di folder root proyek setelah seluruh dependency terpasang dan `.env` dikonfigurasi.

Tekan `Ctrl + C` di terminal untuk menghentikan kedua server dengan aman.

## 12. URL Frontend & Backend

- **Frontend (React + Vite)**: `http://localhost:5173`
- **Backend REST API (Express)**: `http://localhost:5000`
- **Health Check API**: `http://localhost:5000/api/health`

*(Vite sudah dikonfigurasi dengan proxy `/api` dan `/uploads` ke `http://localhost:5000` sehingga komunikasi berjalan mulus tanpa masalah CORS).*

## 13. Akun Demo Lokal

Gunakan akun berikut setelah menjalankan `npm run seed` (hanya untuk demonstrasi lokal):

| Role | Email | Password | Akses Utama |
| :--- | :--- | :--- | :--- |
| **Owner** | `owner@koscontrol.id` | `password123` | Dashboard bisnis, properti, kamar, penghuni, keuangan, akun admin |
| **Admin** | `admin@koscontrol.id` | `password123` | Dashboard operasional, kamar, penghuni, verifikasi bayar, pengaduan |
| **Tenant** | `penghuni@koscontrol.id` | `password123` | Beranda penghuni, info kamar saya, upload bukti bayar, pengaduan |

## 14. Dokumentasi API & Database

- Dokumentasi lengkap endpoint REST API: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- Skema database Mongoose (8 model): [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)
- Daftar & hasil pengujian: [docs/TESTING_CHECKLIST.md](docs/TESTING_CHECKLIST.md)

## 15. Screenshot yang Perlu Dilampirkan (Untuk Laporan UTS)

1. Halaman Login KosControl (Desktop & Mobile).
2. Dashboard Owner dengan statistik dinamis & grafik pemasukan-pengeluaran.
3. Halaman Manajemen Kamar (tampilan Tabel & Kartu + modal Tambah/Edit Kamar).
4. Halaman Verifikasi Pembayaran Admin & Upload Bukti Transfer Penghuni.
5. Dashboard Tenant pada viewport Smartphone (`375px`) dengan Bottom Navigation.
6. MongoDB Atlas Collections menampilkan data tersimpan permanen.

## 16. Penjelasan Materi Pertemuan 1–8 yang Diterapkan

Pemetaan lengkap antara materi **Pertemuan 1 sampai 8** dengan implementasi dan file kode terkait tersedia di [docs/UTS_REQUIREMENTS.md](docs/UTS_REQUIREMENTS.md).

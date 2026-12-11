# Checklist Pengujian & Validasi — KosControl

Dokumen ini mencatat hasil pengujian yang telah dijalankan serta daftar verifikasi akhir yang perlu dijalankan setelah `.env` (koneksi MongoDB Atlas lokal) dikonfigurasi.

---

## A. Pengujian Build & Struktur Kode (Sudah Dijalankan)

- [x] **Instalasi Dependency Monorepo (`npm run install:all`)**: Berhasil memasang package pada root, `client/`, dan `server/`.
- [x] **Production Build Frontend (`npm run build` / `vite build`)**: Berhasil mentransformasi 1.636 modul dan menghasilkan `client/dist/` tanpa error kompilasi atau import.
- [x] **Verifikasi Modul & Syntax Backend**: `node -c server/seeders/seed.js` dan pemuatan `require('./server/server')` berhasil tanpa error.
- [x] **Endpoint Health & Proteksi Auth Express**:
  - `GET /api/health` mengembalikan HTTP `200` dengan payload JSON standar `{ success: true }`.
  - `GET /api/rooms` tanpa JWT mengembalikan HTTP `401` (`Akses ditolak. Silakan login terlebih dahulu.`).
- [x] **Penanganan Koneksi Database Tanpa `.env`**: `node server/server.js` gagal secara bersih (exit code 1) dengan pesan error eksplisit agar pengguna menyalin `.env.example` menjadi `.env`.
- [x] **Inisialisasi Git & `.gitignore`**: Repository Git aktif; `node_modules/`, `.env`, dan `client/dist/` terabaikan dengan benar.

---

## B. Pengujian End-to-End dengan MongoDB Atlas & Browser (Jalankan Setelah Isi `.env`)

Setelah Anda membuat file `.env` dan menjalankan `npm run seed` serta `npm run dev`, uji seluruh poin berikut:

### 1. Koneksi & Seed Database
- [ ] Server Express berjalan di `http://localhost:5000`.
- [ ] MongoDB Atlas terhubung (`[MongoDB] Terhubung ke host: ...`).
- [ ] Perintah `npm run seed` berhasil mengisi 1 properti, 14 kamar, 8 penghuni, data pembayaran, pengeluaran, pengaduan, pengumuman, dan akun demo 3 role.

### 2. Authentication & Role-Based Access Control (RBAC)
- [ ] Login berhasil untuk Owner (`owner@koscontrol.id`), Admin (`admin@koscontrol.id`), dan Penghuni (`penghuni@koscontrol.id`).
- [ ] Redirect otomatis sesuai role (`/owner/dashboard`, `/admin/dashboard`, `/tenant/dashboard`).
- [ ] Penghuni tidak dapat mengakses data penghuni lain maupun laporan keuangan properti.

### 3. Pengujian CRUD Entitas Utama: Kamar (`/api/rooms`)
- [ ] `GET /api/rooms` — Menampilkan daftar kamar beserta pencarian, filter status, filter tipe, sorting, dan pagination.
- [ ] `GET /api/rooms/:id` — Menampilkan detail kamar beserta penghuni aktifnya.
- [ ] `POST /api/rooms` — Tambah kamar baru berhasil dan tersimpan di MongoDB Atlas.
- [ ] `PUT /api/rooms/:id` — Edit kamar (harga, status, fasilitas) berhasil.
- [ ] `DELETE /api/rooms/:id` — Hapus kamar kosong berhasil (dan menolak hapus kamar yang masih berpenghuni aktif).
- [ ] Data kamar tetap tersimpan permanen setelah server di-restart.

### 4. Alur Fitur & Responsivitas UI
- [ ] Frontend menerima seluruh data API melalui Fetch API tanpa error di browser console.
- [ ] Penghuni dapat melihat tagihan bulanan dan mengunggah bukti transfer (`Menunggu verifikasi`).
- [ ] Admin dapat memverifikasi bukti pembayaran menjadi `Lunas` atau menolak dengan alasan.
- [ ] Penghuni dapat mengirim laporan pengaduan dan memantau statusnya (`Baru` -> `Diproses` -> `Selesai`).
- [ ] Tampilan responsif pada viewport Mobile (`320–480px`), Tablet (`481–768px`), Laptop (`769–1024px`), dan Desktop (`1025px+`) tanpa horizontal overflow.

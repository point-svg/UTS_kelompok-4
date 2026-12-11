# Struktur Proyek KosControl

Proyek ini menggunakan struktur monorepo sederhana di folder root `koscontrol/` (workspace aktif) yang memisahkan Frontend (`client/`), Backend (`server/`), dan Dokumentasi (`docs/`).

```text
koscontrol/
├── client/                         # Frontend React + Vite (Port 5173)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/             # Komponen reusable (Button, Input, Modal, DataTable, dll)
│   │   │   ├── complaints/         # Form & detail pengaduan
│   │   │   ├── dashboard/          # Grafik pemasukan & pengeluaran
│   │   │   ├── layout/             # AppLayout (Sidebar + Bottom Nav) & ProtectedRoute
│   │   │   ├── payments/           # Buat tagihan, upload bukti bayar, verifikasi
│   │   │   ├── rooms/              # Form CRUD & detail kamar
│   │   │   └── tenants/            # Form CRUD & detail penghuni + riwayat sewa
│   │   ├── context/                # AuthContext & ToastContext
│   │   ├── pages/
│   │   │   ├── admin/              # Halaman operasional Admin (Kamar, Penghuni, Pembayaran, dll)
│   │   │   ├── auth/               # Halaman Login
│   │   │   ├── owner/              # Halaman khusus Owner (Dashboard, Properti, Admin, Keuangan)
│   │   │   └── tenant/             # Halaman smartphone-first Penghuni & Profil
│   │   ├── services/               # api.js (Fetch API wrapper)
│   │   ├── styles/                 # CSS eksternal modular (variables, global, layout, components, pages)
│   │   ├── utils/                  # formatters.js & storage.js (localStorage UI prefs)
│   │   ├── App.jsx                 # Definisi routing berbasis role
│   │   └── main.jsx                # Entry point React
│   ├── index.html
│   ├── package.json
│   └── vite.config.js              # Konfigurasi proxy /api -> http://localhost:5000
│
├── server/                         # Backend Node.js + Express + Mongoose (Port 5000)
│   ├── config/
│   │   └── db.js                   # Koneksi MongoDB Atlas via Mongoose
│   ├── controllers/                # Logika bisnis & query database per entitas
│   ├── middleware/
│   │   ├── auth.js                 # Verifikasi JWT & pembatasan role (RBAC)
│   │   ├── errorHandler.js         # Error handling terpusat
│   │   └── upload.js               # Konfigurasi Multer untuk unggah gambar
│   ├── models/                     # 8 Mongoose Schemas dengan timestamps & validasi
│   ├── routes/                     # Definisi endpoint RESTful API (/api/*)
│   ├── seeders/
│   │   └── seed.js                 # Script pengisian data demonstrasi (npm run seed)
│   ├── uploads/                    # Penyimpanan gambar lokal saat runtime
│   ├── utils/
│   │   └── response.js             # Helper format JSON konsisten & AppError
│   ├── package.json
│   └── server.js                   # Entry point server Express
│
├── docs/
│   ├── API_DOCUMENTATION.md        # Dokumentasi seluruh endpoint REST API
│   ├── DATABASE_SCHEMA.md          # Skema 8 koleksi MongoDB & relasi
│   ├── TESTING_CHECKLIST.md        # Daftar & hasil pengujian aplikasi
│   └── UTS_REQUIREMENTS.md         # Pemetaan materi Pertemuan 1-8 ke kode proyek
│
├── .env.example                    # Template variabel lingkungan
├── .gitignore                      # Pengecualian node_modules, .env, build outputs
├── package.json                    # Script monorepo (dev, install:all, seed, build)
├── PROJECT_STRUCTURE.md            # Penjelasan struktur proyek ini
├── README.md                       # Panduan lengkap instalasi & demonstrasi
└── run.bat                         # Launcher otomatis untuk Windows 11
```

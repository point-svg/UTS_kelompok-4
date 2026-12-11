# Dokumentasi RESTful API — KosControl

Base URL lokal: `http://localhost:5000/api` (atau `/api` melalui Vite proxy).

Seluruh response menggunakan format JSON standar:

```json
{
  "success": true,
  "message": "Pesan status",
  "data": {}
}
```

Endpoint terproteksi memerlukan header:

```http
Authorization: Bearer <JWT_TOKEN>
```

---

## 1. Health Check
- `GET /api/health` — Memeriksa status server API (`200`).

## 2. Authentication (`/api/auth`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/login` | Publik | Login dengan `{ email, password }`, mengembalikan JWT token & profil user. |
| GET | `/api/auth/me` | Terproteksi | Mengambil data user login dan `tenantProfile` jika role `tenant`. |
| PUT | `/api/auth/profile` | Terproteksi | Memperbarui `name`, `phone`, `avatarUrl` akun sendiri. |
| PUT | `/api/auth/password` | Terproteksi | Mengubah password (`currentPassword`, `newPassword`). |

## 3. Users / Akun Admin (`/api/users`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| GET | `/api/users` | Owner | Daftar akun admin & owner (mendukung `?search=`, `?role=`). |
| POST | `/api/users` | Owner | Membuat akun admin baru (`name`, `email`, `password`, `phone`, `role`). |
| PUT | `/api/users/:id` | Owner | Mengedit akun admin atau status aktif (`isActive`). |
| DELETE | `/api/users/:id` | Owner | Menghapus akun admin (tidak dapat menghapus diri sendiri). |

## 4. Properties (`/api/properties`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| GET | `/api/properties` | Terproteksi | Daftar properti beserta agregasi statistik kamar. |
| GET | `/api/properties/:id` | Terproteksi | Detail properti kos berdasarkan ID. |
| POST | `/api/properties` | Owner | Menambahkan properti kos baru. |
| PUT | `/api/properties/:id` | Owner, Admin | Memperbarui data properti kos. |
| DELETE | `/api/properties/:id` | Owner | Menghapus properti (jika tidak ada kamar terikat). |

## 5. Rooms — Entitas CRUD Utama UTS (`/api/rooms`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| GET | `/api/rooms` | Terproteksi | Daftar kamar dengan query `?search=`, `?status=`, `?roomType=`, `?property=`, `?sortBy=`, `?sortOrder=`, `?page=`, `?limit=`. |
| GET | `/api/rooms/:id` | Terproteksi | Detail kamar berdasarkan ID beserta penghuni aktif (khusus Owner/Admin). |
| POST | `/api/rooms` | Owner, Admin | Menambahkan kamar baru (`roomNumber`, `property`, `roomType`, `price`, `floor`, `areaSize`, `facilities`, `description`, `photoUrl`, `status`). |
| PUT | `/api/rooms/:id` | Owner, Admin | Memperbarui data kamar berdasarkan ID. |
| DELETE | `/api/rooms/:id` | Owner, Admin | Menghapus kamar (ditolak dengan `400` jika masih ditempati penghuni aktif). |

## 6. Tenants (`/api/tenants`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| GET | `/api/tenants` | Owner, Admin | Daftar penghuni (`?search=`, `?status=`). |
| GET | `/api/tenants/:id` | Owner, Admin | Detail penghuni & `rentalHistory`. |
| POST | `/api/tenants` | Owner, Admin | Menambah penghuni, otomatis mengubah status kamar menjadi `Terisi` dan opsional membuat akun login tenant. |
| PUT | `/api/tenants/:id` | Owner, Admin | Memperbarui data penghuni, pindah kamar, atau checkout (`Keluar`). |
| DELETE | `/api/tenants/:id` | Owner, Admin | Menghapus data penghuni dan mengosongkan kamar terkait. |

## 7. Payments (`/api/payments`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| GET | `/api/payments` | Terproteksi | Owner/Admin melihat semua tagihan (`?status=`, `?billingMonth=`, `?search=`). Tenant hanya melihat tagihan miliknya sendiri. |
| GET | `/api/payments/:id` | Terproteksi | Detail tagihan (Tenant hanya miliknya sendiri). |
| POST | `/api/payments` | Owner, Admin | Membuat tagihan manual atau massal (`bulkGenerate: true`) untuk seluruh penghuni aktif. |
| PUT | `/api/payments/:id` | Terproteksi | Tenant mengirim `proofUrl`, `paymentMethod`, `notes` (status menjadi `Menunggu verifikasi`). Owner/Admin memverifikasi (`Lunas`) atau menolak (`Ditolak`). |
| DELETE | `/api/payments/:id` | Owner, Admin | Menghapus tagihan. |

## 8. Expenses (`/api/expenses`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| GET | `/api/expenses` | Owner, Admin | Daftar pengeluaran & ringkasan `meta: { totalIncome, totalExpense, netBalance }` (mendukung `?month=YYYY-MM`, `?category=`, `?search=`). |
| POST | `/api/expenses` | Owner, Admin | Mencatat pengeluaran baru. |
| PUT | `/api/expenses/:id` | Owner, Admin | Memperbarui catatan pengeluaran. |
| DELETE | `/api/expenses/:id` | Owner, Admin | Menghapus catatan pengeluaran. |

## 9. Complaints (`/api/complaints`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| GET | `/api/complaints` | Terproteksi | Owner/Admin melihat semua pengaduan; Tenant hanya pengaduannya sendiri. |
| GET | `/api/complaints/:id` | Terproteksi | Detail pengaduan. |
| POST | `/api/complaints` | Terproteksi | Membuat laporan pengaduan baru. |
| PUT | `/api/complaints/:id` | Terproteksi | Owner/Admin memperbarui status (`Baru`, `Diproses`, `Selesai`, `Ditolak`) & `adminNotes`. |
| DELETE | `/api/complaints/:id` | Owner, Admin | Menghapus laporan pengaduan. |

## 10. Announcements (`/api/announcements`)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| GET | `/api/announcements` | Terproteksi | Daftar pengumuman tersaring sesuai role pengguna. |
| POST | `/api/announcements` | Owner, Admin | Mempublikasikan pengumuman baru. |
| PUT | `/api/announcements/:id` | Owner, Admin | Mengedit pengumuman. |
| DELETE | `/api/announcements/:id` | Owner, Admin | Menghapus pengumuman. |

## 11. Dashboard & Upload
- `GET /api/dashboard/owner` (Owner) — Statistik lengkap, grafik 6 bulan pemasukan & pengeluaran, aktivitas terbaru.
- `GET /api/dashboard/admin` (Owner, Admin) — Statistik operasional harian, verifikasi tertunda, pengaduan terbaru.
- `GET /api/dashboard/tenant` (Tenant) — Data personal penghuni, kamar, tagihan bulan ini, pengumuman, dan pengaduan pribadi.
- `POST /api/upload` (Terproteksi) — Mengunggah gambar (`multipart/form-data`, field `image`, maksimal 5 MB) dan mengembalikan `{ url: "/uploads/..." }`.

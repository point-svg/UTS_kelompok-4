# Skema Database MongoDB — KosControl

Database utama menggunakan **MongoDB Atlas** melalui ODM **Mongoose**. Seluruh model menerapkan `timestamps: true` (`createdAt`, `updatedAt`), validasi field, dan relasi antar dokumen menggunakan `ObjectId`.

---

## Ringkasan Koleksi & Relasi

1. **User** (`users`) — Akun autentikasi (`owner`, `admin`, `tenant`). Password di-hash menggunakan `bcryptjs` sebelum disimpan dan disembunyikan (`select: false`).
2. **Property** (`properties`) — Data bangunan/properti kos, berelasi ke `User` (`owner`).
3. **Room** (`rooms`) — Unit kamar kos (Entitas CRUD Utama UTS), berelasi ke `Property` (`property`). Memiliki compound unique index `(property, roomNumber)`.
4. **Tenant** (`tenants`) — Data penghuni kos, berelasi ke `User` (`user`), `Room` (`room`), dan `Property` (`property`), serta menyimpan sub-dokumen `rentalHistory`.
5. **Payment** (`payments`) — Tagihan & pembayaran sewa bulanan, berelasi ke `Tenant`, `Room`, `Property`, dan `User` (`verifiedBy`).
6. **Expense** (`expenses`) — Catatan pengeluaran operasional, berelasi ke `Property` dan `User` (`recordedBy`).
7. **Complaint** (`complaints`) — Laporan pengaduan fasilitas dari penghuni, berelasi ke `Tenant` dan `Room`.
8. **Announcement** (`announcements`) — Pengumuman resmi kos, berelasi ke `Property` (opsional) dan `User` (`createdBy`).

---

## Detail Field Per Model

### 1. `User`
- `name`: String (required, 2-100 char)
- `email`: String (required, unique, lowercase, valid email)
- `password`: String (required, min 6 char, `select: false`)
- `role`: Enum `['owner', 'admin', 'tenant']` (default `'tenant'`)
- `phone`: String
- `avatarUrl`: String
- `isActive`: Boolean (default `true`)

### 2. `Property`
- `name`: String (required, max 120 char)
- `address`: String (required)
- `description`: String
- `facilities`: `[String]`
- `managerName`: String
- `managerContact`: String (required)
- `photoUrl`: String
- `owner`: ObjectId ref `User` (required)

### 3. `Room`
- `roomNumber`: String (required, max 20 char)
- `property`: ObjectId ref `Property` (required)
- `roomType`: Enum `['Standard', 'Deluxe', 'VIP', 'Studio']` (required)
- `price`: Number (required, min 0)
- `floor`: Number (required, min 1)
- `areaSize`: String (required)
- `facilities`: `[String]`
- `description`: String
- `photoUrl`: String
- `status`: Enum `['Kosong', 'Terisi', 'Dipesan', 'Maintenance']` (default `'Kosong'`)

### 4. `Tenant`
- `user`: ObjectId ref `User`
- `fullName`: String (required)
- `email`: String (required)
- `phone`: String (required)
- `identityNumber`: String (required, data demo)
- `room`: ObjectId ref `Room`
- `property`: ObjectId ref `Property`
- `checkInDate`: Date (required)
- `checkOutDate`: Date
- `monthlyRent`: Number (required, min 0)
- `status`: Enum `['Aktif', 'Keluar', 'Menunggu']` (default `'Aktif'`)
- `emergencyContact`: String
- `rentalHistory`: Array of `{ roomNumber, propertyName, checkInDate, checkOutDate, monthlyRent, notes }`

### 5. `Payment`
- `tenant`: ObjectId ref `Tenant` (required)
- `room`: ObjectId ref `Room` (required)
- `property`: ObjectId ref `Property` (required)
- `billingMonth`: String (required, format `YYYY-MM`)
- `amount`: Number (required, min 0)
- `dueDate`: Date (required)
- `paidAt`: Date
- `paymentMethod`: Enum `['Transfer Bank', 'Tunai', 'QRIS Manual']`
- `proofUrl`: String
- `status`: Enum `['Belum dibayar', 'Menunggu verifikasi', 'Lunas', 'Terlambat', 'Ditolak']`
- `notes`: String
- `rejectionReason`: String
- `verifiedBy`: ObjectId ref `User`

### 6. `Expense`
- `property`: ObjectId ref `Property` (required)
- `title`: String (required)
- `category`: Enum `['Listrik', 'Air', 'Internet', 'Perawatan', 'Kebersihan', 'Gaji', 'Lainnya']` (required)
- `amount`: Number (required, min 1)
- `date`: Date (required)
- `description`: String
- `recordedBy`: ObjectId ref `User` (required)

### 7. `Complaint`
- `title`: String (required)
- `category`: Enum `['Kerusakan fasilitas', 'Air', 'Listrik', 'Kebersihan', 'Keamanan', 'Lainnya']` (required)
- `description`: String (required)
- `photoUrl`: String
- `reportDate`: Date (default `Date.now`)
- `tenant`: ObjectId ref `Tenant` (required)
- `room`: ObjectId ref `Room`
- `status`: Enum `['Baru', 'Diproses', 'Selesai', 'Ditolak']` (default `'Baru'`)
- `adminNotes`: String
- `resolvedAt`: Date

### 8. `Announcement`
- `title`: String (required)
- `content`: String (required)
- `targetRole`: Enum `['all', 'tenant', 'admin']` (default `'all'`)
- `property`: ObjectId ref `Property`
- `publishedAt`: Date (default `Date.now`)
- `isPinned`: Boolean (default `false`)
- `createdBy`: ObjectId ref `User` (required)

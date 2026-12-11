const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

const rootEnvPath = path.resolve(__dirname, '..', '..', '.env');
const localEnvPath = path.resolve(__dirname, '..', '.env');
if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else if (fs.existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
} else {
  dotenv.config();
}

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Property = require('../models/Property');
const Room = require('../models/Room');
const Tenant = require('../models/Tenant');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const Complaint = require('../models/Complaint');
const Announcement = require('../models/Announcement');

const getMonthKeyOffset = (offsetMonths = 0) => {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + offsetMonths, 1);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  return {
    key: `${year}-${month}`,
    date: target,
  };
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('[Seed] Membersihkan data lama...');
    await Promise.all([
      User.deleteMany({}),
      Property.deleteMany({}),
      Room.deleteMany({}),
      Tenant.deleteMany({}),
      Payment.deleteMany({}),
      Expense.deleteMany({}),
      Complaint.deleteMany({}),
      Announcement.deleteMany({}),
    ]);

    console.log('[Seed] Membuat akun demo (Owner, Admin, Tenant)...');
    const [ownerUser, adminUser, tenantUser1, tenantUser2, tenantUser3] = await User.create([
      {
        name: 'Hendra Wijaya',
        email: 'owner@koscontrol.id',
        password: 'password123',
        role: 'owner',
        phone: '081234567890',
      },
      {
        name: 'Rina Kusuma',
        email: 'admin@koscontrol.id',
        password: 'password123',
        role: 'admin',
        phone: '081298765432',
      },
      {
        name: 'Budi Santoso',
        email: 'penghuni@koscontrol.id',
        password: 'password123',
        role: 'tenant',
        phone: '085611223344',
      },
      {
        name: 'Siti Rahmawati',
        email: 'siti@koscontrol.id',
        password: 'password123',
        role: 'tenant',
        phone: '085722334455',
      },
      {
        name: 'Andi Pratama',
        email: 'andi@koscontrol.id',
        password: 'password123',
        role: 'tenant',
        phone: '085833445566',
      },
    ]);

    console.log('[Seed] Membuat properti kos...');
    const property = await Property.create({
      name: 'KosControl Harmoni Residence',
      address: 'Jl. Melati Raya No. 42, Coblong, Kota Bandung, Jawa Barat',
      description:
        'Hunian kos modern, bersih, aman, dan strategis dekat area kampus serta pusat perkantoran dengan fasilitas lengkap.',
      facilities: [
        'Wi-Fi 100 Mbps',
        'Dapur Bersama',
        'Parkir Motor & Mobil',
        'CCTV 24 Jam',
        'Mesin Cuci & Area Jemur',
        'Air Minum RO Gratis',
      ],
      managerName: 'Rina Kusuma',
      managerContact: '081298765432',
      photoUrl:
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
      owner: ownerUser._id,
    });

    console.log('[Seed] Membuat 14 kamar kos...');
    const roomsData = [
      {
        roomNumber: '101',
        roomType: 'Deluxe',
        price: 1750000,
        floor: 1,
        areaSize: '3.5 x 4 m',
        facilities: ['AC', 'Kamar Mandi Dalam', 'Kasur Queen', 'Lemari', 'Meja Belajar', 'Wi-Fi'],
        description: 'Kamar lantai 1 menghadap taman dalam, pencahayaan alami baik.',
        status: 'Terisi',
      },
      {
        roomNumber: '102',
        roomType: 'Standard',
        price: 1250000,
        floor: 1,
        areaSize: '3 x 3.5 m',
        facilities: ['Kipas Angin', 'Kasur Single', 'Lemari', 'Meja Belajar', 'Wi-Fi'],
        description: 'Kamar nyaman dan ekonomis dekat area lobi.',
        status: 'Terisi',
      },
      {
        roomNumber: '103',
        roomType: 'Standard',
        price: 1250000,
        floor: 1,
        areaSize: '3 x 3.5 m',
        facilities: ['Kipas Angin', 'Kasur Single', 'Lemari', 'Meja Belajar', 'Wi-Fi'],
        description: 'Kamar standar rapi dengan ventilasi optimal.',
        status: 'Kosong',
      },
      {
        roomNumber: '104',
        roomType: 'Deluxe',
        price: 1750000,
        floor: 1,
        areaSize: '3.5 x 4 m',
        facilities: ['AC', 'Kamar Mandi Dalam', 'Kasur Queen', 'Lemari', 'Meja Kerja'],
        description: 'Kamar deluxe dengan kamar mandi dalam dan water heater.',
        status: 'Terisi',
      },
      {
        roomNumber: '105',
        roomType: 'Standard',
        price: 1300000,
        floor: 1,
        areaSize: '3 x 4 m',
        facilities: ['Kipas Angin', 'Kasur Single', 'Lemari', 'Wi-Fi'],
        description: 'Sedang perbaikan cat dinding dan keran air.',
        status: 'Maintenance',
      },
      {
        roomNumber: '201',
        roomType: 'Deluxe',
        price: 1850000,
        floor: 2,
        areaSize: '3.5 x 4 m',
        facilities: ['AC', 'Kamar Mandi Dalam', 'Water Heater', 'Kasur Queen', 'Smart TV'],
        description: 'Kamar lantai 2 dengan balkon kecil.',
        status: 'Terisi',
      },
      {
        roomNumber: '202',
        roomType: 'Deluxe',
        price: 1850000,
        floor: 2,
        areaSize: '3.5 x 4 m',
        facilities: ['AC', 'Kamar Mandi Dalam', 'Water Heater', 'Kasur Queen', 'Meja Kerja'],
        description: 'Kamar tenang menghadap timur.',
        status: 'Terisi',
      },
      {
        roomNumber: '203',
        roomType: 'Standard',
        price: 1350000,
        floor: 2,
        areaSize: '3 x 3.5 m',
        facilities: ['AC', 'Kasur Single', 'Lemari', 'Meja Belajar', 'Wi-Fi'],
        description: 'Kamar standar ber-AC siap huni.',
        status: 'Kosong',
      },
      {
        roomNumber: '204',
        roomType: 'VIP',
        price: 2400000,
        floor: 2,
        areaSize: '4 x 5 m',
        facilities: ['AC', 'Kamar Mandi Dalam', 'Water Heater', 'Smart TV', 'Kulkas Mini', 'Balkon'],
        description: 'Kamar VIP luas dengan sofa mini dan kulkas.',
        status: 'Terisi',
      },
      {
        roomNumber: '205',
        roomType: 'Standard',
        price: 1350000,
        floor: 2,
        areaSize: '3 x 3.5 m',
        facilities: ['AC', 'Kasur Single', 'Lemari', 'Wi-Fi'],
        description: 'Sudah dipesan oleh calon penghuni baru.',
        status: 'Dipesan',
      },
      {
        roomNumber: '301',
        roomType: 'VIP',
        price: 2500000,
        floor: 3,
        areaSize: '4.5 x 5 m',
        facilities: ['AC', 'Kamar Mandi Dalam', 'Water Heater', 'Smart TV', 'Kulkas Mini', 'Sofa'],
        description: 'Kamar VIP lantai 3 dengan pemandangan kota.',
        status: 'Terisi',
      },
      {
        roomNumber: '302',
        roomType: 'Studio',
        price: 2900000,
        floor: 3,
        areaSize: '5 x 6 m',
        facilities: ['AC', 'Kamar Mandi Dalam', 'Dapur Pribadi', 'Smart TV', 'Kulkas', 'Balkon'],
        description: 'Tipe Studio eksklusif dilengkapi pantry pribadi.',
        status: 'Kosong',
      },
      {
        roomNumber: '303',
        roomType: 'Deluxe',
        price: 1850000,
        floor: 3,
        areaSize: '3.5 x 4 m',
        facilities: ['AC', 'Kamar Mandi Dalam', 'Kasur Queen', 'Meja Kerja'],
        description: 'Kamar nyaman lantai 3 bebas bising.',
        status: 'Kosong',
      },
      {
        roomNumber: '304',
        roomType: 'Studio',
        price: 2950000,
        floor: 3,
        areaSize: '5 x 6 m',
        facilities: ['AC', 'Kamar Mandi Dalam', 'Dapur Pribadi', 'Smart TV', 'Kulkas', 'Mesin Cuci'],
        description: 'Unit studio premium untuk profesional muda.',
        status: 'Maintenance',
      },
    ].map((r) => ({
      ...r,
      property: property._id,
      photoUrl:
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=700&q=80',
    }));

    const rooms = await Room.insertMany(roomsData);
    const roomByNum = Object.fromEntries(rooms.map((r) => [r.roomNumber, r]));

    console.log('[Seed] Membuat 8 data penghuni...');
    const tenants = await Tenant.insertMany([
      {
        user: tenantUser1._id,
        fullName: 'Budi Santoso',
        email: 'penghuni@koscontrol.id',
        phone: '085611223344',
        identityNumber: '3273011508990001',
        room: roomByNum['101']._id,
        property: property._id,
        checkInDate: new Date('2026-06-01'),
        monthlyRent: roomByNum['101'].price,
        status: 'Aktif',
        emergencyContact: 'Ibu Sri (081322114455)',
        rentalHistory: [
          {
            roomNumber: '101',
            propertyName: property.name,
            checkInDate: new Date('2026-06-01'),
            monthlyRent: roomByNum['101'].price,
            notes: 'Penghuni tetap mahasiswa semester akhir',
          },
        ],
      },
      {
        user: tenantUser2._id,
        fullName: 'Siti Rahmawati',
        email: 'siti@koscontrol.id',
        phone: '085722334455',
        identityNumber: '3273022204010002',
        room: roomByNum['102']._id,
        property: property._id,
        checkInDate: new Date('2026-07-10'),
        monthlyRent: roomByNum['102'].price,
        status: 'Aktif',
        emergencyContact: 'Bapak Agus (081344556677)',
        rentalHistory: [
          {
            roomNumber: '102',
            propertyName: property.name,
            checkInDate: new Date('2026-07-10'),
            monthlyRent: roomByNum['102'].price,
            notes: 'Kontrak tahunan',
          },
        ],
      },
      {
        user: tenantUser3._id,
        fullName: 'Andi Pratama',
        email: 'andi@koscontrol.id',
        phone: '085833445566',
        identityNumber: '3273031011980003',
        room: roomByNum['104']._id,
        property: property._id,
        checkInDate: new Date('2026-08-01'),
        monthlyRent: roomByNum['104'].price,
        status: 'Aktif',
        emergencyContact: 'Kakak Riko (081255667788)',
        rentalHistory: [
          {
            roomNumber: '104',
            propertyName: property.name,
            checkInDate: new Date('2026-08-01'),
            monthlyRent: roomByNum['104'].price,
            notes: 'Karyawan swasta',
          },
        ],
      },
      {
        fullName: 'Dewi Lestari',
        email: 'dewi.lestari@demo.id',
        phone: '081944556677',
        identityNumber: '3273040503000004',
        room: roomByNum['201']._id,
        property: property._id,
        checkInDate: new Date('2026-05-15'),
        monthlyRent: roomByNum['201'].price,
        status: 'Aktif',
        emergencyContact: 'Ibu Yanti (081277889900)',
        rentalHistory: [
          {
            roomNumber: '201',
            propertyName: property.name,
            checkInDate: new Date('2026-05-15'),
            monthlyRent: roomByNum['201'].price,
            notes: 'Penghuni aktif',
          },
        ],
      },
      {
        fullName: 'Fajar Nugroho',
        email: 'fajar.nugroho@demo.id',
        phone: '082155667788',
        identityNumber: '3273051907970005',
        room: roomByNum['202']._id,
        property: property._id,
        checkInDate: new Date('2026-09-01'),
        monthlyRent: roomByNum['202'].price,
        status: 'Aktif',
        emergencyContact: 'Bapak Darmo (081388990011)',
        rentalHistory: [
          {
            roomNumber: '202',
            propertyName: property.name,
            checkInDate: new Date('2026-09-01'),
            monthlyRent: roomByNum['202'].price,
            notes: 'Penghuni aktif',
          },
        ],
      },
      {
        fullName: 'Nadia Putri',
        email: 'nadia.putri@demo.id',
        phone: '082266778899',
        identityNumber: '3273062812960006',
        room: roomByNum['204']._id,
        property: property._id,
        checkInDate: new Date('2026-04-01'),
        monthlyRent: roomByNum['204'].price,
        status: 'Aktif',
        emergencyContact: 'Ibu Kartini (081122334455)',
        rentalHistory: [
          {
            roomNumber: '204',
            propertyName: property.name,
            checkInDate: new Date('2026-04-01'),
            monthlyRent: roomByNum['204'].price,
            notes: 'Penghuni VIP',
          },
        ],
      },
      {
        fullName: 'Reza Mahendra',
        email: 'reza.mahendra@demo.id',
        phone: '082377889900',
        identityNumber: '3273071209950007',
        room: roomByNum['301']._id,
        property: property._id,
        checkInDate: new Date('2026-03-01'),
        monthlyRent: roomByNum['301'].price,
        status: 'Aktif',
        emergencyContact: 'Bapak Hendro (081233445566)',
        rentalHistory: [
          {
            roomNumber: '301',
            propertyName: property.name,
            checkInDate: new Date('2026-03-01'),
            monthlyRent: roomByNum['301'].price,
            notes: 'Penghuni VIP lantai 3',
          },
        ],
      },
      {
        fullName: 'Tari Wulandari',
        email: 'tari.wulan@demo.id',
        phone: '081588990011',
        identityNumber: '3273080302990008',
        room: null,
        property: property._id,
        checkInDate: new Date('2025-11-01'),
        checkOutDate: new Date('2026-10-31'),
        monthlyRent: 1350000,
        status: 'Keluar',
        emergencyContact: 'Ibu Murni (081599001122)',
        rentalHistory: [
          {
            roomNumber: '203',
            propertyName: property.name,
            checkInDate: new Date('2025-11-01'),
            checkOutDate: new Date('2026-10-31'),
            monthlyRent: 1350000,
            notes: 'Selesai masa sewa 1 tahun',
          },
        ],
      },
    ]);

    const activeTenants = tenants.filter((t) => t.status === 'Aktif');
    const monthMinus2 = getMonthKeyOffset(-2);
    const monthMinus1 = getMonthKeyOffset(-1);
    const monthCurrent = getMonthKeyOffset(0);

    console.log('[Seed] Membuat data tagihan & pembayaran 3 bulan...');
    const paymentsPayload = [];

    // 2 months ago: all Lunas
    activeTenants.forEach((t) => {
      paymentsPayload.push({
        tenant: t._id,
        room: t.room,
        property: property._id,
        billingMonth: monthMinus2.key,
        amount: t.monthlyRent,
        dueDate: new Date(monthMinus2.date.getFullYear(), monthMinus2.date.getMonth(), 10),
        paidAt: new Date(monthMinus2.date.getFullYear(), monthMinus2.date.getMonth(), 7),
        paymentMethod: 'Transfer Bank',
        proofUrl: 'https://placehold.co/400x600/e2e8f0/087f5b?text=Bukti+Transfer+Lunas',
        status: 'Lunas',
        verifiedBy: adminUser._id,
        notes: `Pembayaran sewa bulan ${monthMinus2.key}`,
      });
    });

    // 1 month ago: mostly Lunas, 1 Terlambat
    activeTenants.forEach((t, idx) => {
      const isLate = idx === 4;
      paymentsPayload.push({
        tenant: t._id,
        room: t.room,
        property: property._id,
        billingMonth: monthMinus1.key,
        amount: t.monthlyRent,
        dueDate: new Date(monthMinus1.date.getFullYear(), monthMinus1.date.getMonth(), 10),
        paidAt: isLate ? null : new Date(monthMinus1.date.getFullYear(), monthMinus1.date.getMonth(), 8),
        paymentMethod: 'Transfer Bank',
        proofUrl: isLate ? '' : 'https://placehold.co/400x600/e2e8f0/087f5b?text=Bukti+Transfer+Lunas',
        status: isLate ? 'Terlambat' : 'Lunas',
        verifiedBy: isLate ? null : adminUser._id,
        notes: `Tagihan sewa bulan ${monthMinus1.key}`,
      });
    });

    // Current month: mix of Lunas, Menunggu verifikasi, Belum dibayar
    activeTenants.forEach((t, idx) => {
      let status = 'Belum dibayar';
      let paidAt = null;
      let proofUrl = '';
      let verifiedBy = null;

      if (idx === 1 || idx === 3 || idx === 5) {
        status = 'Lunas';
        paidAt = new Date();
        proofUrl = 'https://placehold.co/400x600/e2e8f0/087f5b?text=Bukti+Transfer+Lunas';
        verifiedBy = adminUser._id;
      } else if (idx === 2 || idx === 6) {
        status = 'Menunggu verifikasi';
        paidAt = new Date();
        proofUrl = 'https://placehold.co/400x600/fef3c7/d97706?text=Menunggu+Verifikasi';
      }

      paymentsPayload.push({
        tenant: t._id,
        room: t.room,
        property: property._id,
        billingMonth: monthCurrent.key,
        amount: t.monthlyRent,
        dueDate: new Date(monthCurrent.date.getFullYear(), monthCurrent.date.getMonth(), 10),
        paidAt,
        paymentMethod: 'Transfer Bank',
        proofUrl,
        status,
        verifiedBy,
        notes: `Tagihan sewa bulan ${monthCurrent.key}`,
      });
    });

    await Payment.insertMany(paymentsPayload);

    console.log('[Seed] Membuat data pengeluaran operasional...');
    await Expense.insertMany([
      {
        property: property._id,
        title: 'Tagihan Listrik PLN Bulanan',
        category: 'Listrik',
        amount: 2150000,
        date: new Date(monthCurrent.date.getFullYear(), monthCurrent.date.getMonth(), 5),
        description: 'Pembayaran token dan meteran utama kos.',
        recordedBy: adminUser._id,
      },
      {
        property: property._id,
        title: 'Tagihan PDAM & Pompa Air',
        category: 'Air',
        amount: 650000,
        date: new Date(monthCurrent.date.getFullYear(), monthCurrent.date.getMonth(), 6),
        description: 'Tagihan air bersih bulanan seluruh lantai.',
        recordedBy: adminUser._id,
      },
      {
        property: property._id,
        title: 'Langganan Internet Biznet 100 Mbps',
        category: 'Internet',
        amount: 550000,
        date: new Date(monthCurrent.date.getFullYear(), monthCurrent.date.getMonth(), 3),
        description: 'Paket internet Wi-Fi kos bulan berjalan.',
        recordedBy: ownerUser._id,
      },
      {
        property: property._id,
        title: 'Gaji Penjaga & Kebersihan Kos',
        category: 'Gaji',
        amount: 1800000,
        date: new Date(monthCurrent.date.getFullYear(), monthCurrent.date.getMonth(), 2),
        description: 'Honorarium kebersihan dan keamanan bulanan.',
        recordedBy: ownerUser._id,
      },
      {
        property: property._id,
        title: 'Perbaikan Keran & Cat Kamar 105',
        category: 'Perawatan',
        amount: 475000,
        date: new Date(monthMinus1.date.getFullYear(), monthMinus1.date.getMonth(), 18),
        description: 'Pembelian cat tembok dan penggantian keran wastafel.',
        recordedBy: adminUser._id,
      },
      {
        property: property._id,
        title: 'Tagihan Listrik PLN Bulan Lalu',
        category: 'Listrik',
        amount: 2050000,
        date: new Date(monthMinus1.date.getFullYear(), monthMinus1.date.getMonth(), 5),
        description: 'Tagihan listrik bulan sebelumnya.',
        recordedBy: ownerUser._id,
      },
      {
        property: property._id,
        title: 'Perlengkapan Kebersihan Area Umum',
        category: 'Kebersihan',
        amount: 320000,
        date: new Date(monthMinus2.date.getFullYear(), monthMinus2.date.getMonth(), 12),
        description: 'Sabun pel, disinfektan, dan plastik sampah.',
        recordedBy: adminUser._id,
      },
    ]);

    console.log('[Seed] Membuat data pengaduan penghuni...');
    await Complaint.insertMany([
      {
        title: 'AC Kamar Kurang Dingin',
        category: 'Kerusakan fasilitas',
        description: 'AC di kamar 101 terasa kurang dingin sejak kemarin sore, mohon pengecekan freon.',
        tenant: tenants[0]._id,
        room: roomByNum['101']._id,
        status: 'Diproses',
        adminNotes: 'Teknisi AC dijadwalkan datang besok pukul 10.00 WIB.',
      },
      {
        title: 'Lampu Lorong Lantai 1 Redup',
        category: 'Listrik',
        description: 'Lampu di depan kamar 102 berkedip-kedip saat malam hari.',
        tenant: tenants[1]._id,
        room: roomByNum['102']._id,
        status: 'Baru',
        adminNotes: '',
      },
      {
        title: 'Debit Air Wastafel Kecil',
        category: 'Air',
        description: 'Aliran air di wastafel kamar mandi dalam terasa lebih kecil dari biasanya.',
        tenant: tenants[2]._id,
        room: roomByNum['104']._id,
        status: 'Selesai',
        adminNotes: 'Filter keran sudah dibersihkan dan aliran air kembali normal.',
        resolvedAt: new Date(),
      },
      {
        title: 'Jadwal Pembersihan Dapur Bersama',
        category: 'Kebersihan',
        description: 'Mohon tempat sampah dapur bersama dikosongkan lebih rutin saat akhir pekan.',
        tenant: tenants[3]._id,
        room: roomByNum['201']._id,
        status: 'Selesai',
        adminNotes: 'Petugas kebersihan sudah menambah jadwal pengambilan sampah Sabtu & Minggu.',
        resolvedAt: new Date(),
      },
    ]);

    console.log('[Seed] Membuat data pengumuman...');
    await Announcement.insertMany([
      {
        title: 'Jadwal Pembersihan Toren Air & Maintenance Listrik',
        content:
          'Diberitahukan kepada seluruh penghuni bahwa pada hari Sabtu pukul 09.00 - 11.00 WIB akan dilakukan pembersihan toren air rutin. Mohon menampung air secukupnya sebelum waktu tersebut.',
        targetRole: 'all',
        property: property._id,
        isPinned: true,
        publishedAt: new Date(),
        createdBy: adminUser._id,
      },
      {
        title: 'Batas Waktu Pembayaran Sewa Bulanan',
        content:
          'Pembayaran sewa kamar jatuh tempo setiap tanggal 10 setiap bulannya. Mohon unggah bukti transfer melalui menu Tagihan & Pembayaran di aplikasi KosControl.',
        targetRole: 'tenant',
        property: property._id,
        isPinned: false,
        publishedAt: new Date(Date.now() - 86400000 * 2),
        createdBy: ownerUser._id,
      },
      {
        title: 'Pengingat Verifikasi Bukti Transfer Penghuni',
        content:
          'Mohon admin memeriksa bukti transfer yang masuk pada status Menunggu verifikasi maksimal 1x24 jam kerja.',
        targetRole: 'admin',
        property: property._id,
        isPinned: false,
        publishedAt: new Date(Date.now() - 86400000 * 3),
        createdBy: ownerUser._id,
      },
      {
        title: 'Aturan Tamu & Jam Malam Kos',
        content:
          'Tamu diperbolehkan berkunjung di area ruang tamu hingga pukul 21.30 WIB dan wajib melapor kepada pengelola apabila ada keperluan mendesak.',
        targetRole: 'all',
        property: property._id,
        isPinned: false,
        publishedAt: new Date(Date.now() - 86400000 * 7),
        createdBy: adminUser._id,
      },
    ]);

    console.log('\n=================================================');
    console.log('SEED DATABASE KOSCONTROL BERHASIL!');
    console.log('Akun Demo Lokal:');
    console.log('  Owner  : owner@koscontrol.id    / password123');
    console.log('  Admin  : admin@koscontrol.id    / password123');
    console.log('  Tenant : penghuni@koscontrol.id / password123');
    console.log('=================================================\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('[Seed ERROR]', error.message);
    process.exit(1);
  }
};

seedDatabase();

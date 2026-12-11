const Tenant = require('../models/Tenant');
const Room = require('../models/Room');
const User = require('../models/User');
const { AppError, sendSuccess } = require('../utils/response');

/**
 * GET /api/tenants
 */
const getTenants = async (req, res, next) => {
  try {
    const { search = '', status = 'all', property = 'all' } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (property && property !== 'all') {
      filter.property = property;
    }

    if (search && String(search).trim() !== '') {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { fullName: regex },
        { email: regex },
        { phone: regex },
        { identityNumber: regex },
      ];
    }

    const tenants = await Tenant.find(filter)
      .populate('room', 'roomNumber roomType floor price status')
      .populate('property', 'name')
      .populate('user', 'email isActive role')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Data penghuni berhasil diambil.', tenants);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tenants/:id
 */
const getTenantById = async (req, res, next) => {
  try {
    const tenant = await Tenant.findById(req.params.id)
      .populate('room', 'roomNumber roomType floor price status areaSize facilities')
      .populate('property', 'name address managerContact')
      .populate('user', 'name email isActive');

    if (!tenant) {
      return next(new AppError('Data penghuni tidak ditemukan.', 404));
    }

    return sendSuccess(res, 200, 'Detail penghuni berhasil diambil.', tenant);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/tenants
 */
const createTenant = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      identityNumber,
      room: roomId,
      checkInDate,
      checkOutDate,
      monthlyRent,
      status = 'Aktif',
      emergencyContact = '',
      createUserAccount = false,
      accountPassword = '',
    } = req.body;

    if (!fullName || !email || !phone || !identityNumber || !checkInDate) {
      return next(
        new AppError('Nama lengkap, email, nomor telepon, nomor identitas, dan tanggal masuk wajib diisi.', 400)
      );
    }

    let roomDoc = null;
    let propertyId = null;
    let rentAmount = monthlyRent !== undefined && monthlyRent !== '' ? Number(monthlyRent) : 0;

    if (roomId) {
      roomDoc = await Room.findById(roomId).populate('property', 'name');
      if (!roomDoc) {
        return next(new AppError('Kamar yang dipilih tidak ditemukan.', 404));
      }
      if (status === 'Aktif' && roomDoc.status === 'Terisi') {
        const existingOccupant = await Tenant.findOne({ room: roomDoc._id, status: 'Aktif' });
        if (existingOccupant) {
          return next(
            new AppError(`Kamar ${roomDoc.roomNumber} sudah ditempati oleh ${existingOccupant.fullName}.`, 400)
          );
        }
      }
      propertyId = roomDoc.property?._id || roomDoc.property;
      if (!rentAmount) {
        rentAmount = roomDoc.price;
      }
    }

    if (Number.isNaN(rentAmount) || rentAmount < 0) {
      return next(new AppError('Harga sewa bulanan tidak valid.', 400));
    }

    // Link existing tenant user or optionally create one
    let userId = null;
    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      if (existingUser.role === 'tenant') {
        userId = existingUser._id;
      }
    } else if (createUserAccount) {
      if (!accountPassword || String(accountPassword).length < 6) {
        return next(new AppError('Password akun penghuni minimal 6 karakter.', 400));
      }
      const newUser = await User.create({
        name: String(fullName).trim(),
        email: normalizedEmail,
        password: String(accountPassword),
        role: 'tenant',
        phone: String(phone).trim(),
      });
      userId = newUser._id;
    }

    const rentalHistory = roomDoc
      ? [
          {
            roomNumber: roomDoc.roomNumber,
            propertyName: roomDoc.property?.name || '',
            checkInDate: new Date(checkInDate),
            checkOutDate: checkOutDate ? new Date(checkOutDate) : null,
            monthlyRent: rentAmount,
            notes: 'Penempatan kamar awal',
          },
        ]
      : [];

    const tenant = await Tenant.create({
      user: userId,
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      identityNumber: String(identityNumber).trim(),
      room: roomDoc ? roomDoc._id : null,
      property: propertyId,
      checkInDate: new Date(checkInDate),
      checkOutDate: checkOutDate ? new Date(checkOutDate) : null,
      monthlyRent: rentAmount,
      status,
      emergencyContact: String(emergencyContact).trim(),
      rentalHistory,
    });

    if (roomDoc && status === 'Aktif') {
      roomDoc.status = 'Terisi';
      await roomDoc.save();
    } else if (roomDoc && status === 'Menunggu') {
      roomDoc.status = 'Dipesan';
      await roomDoc.save();
    }

    const populated = await Tenant.findById(tenant._id)
      .populate('room', 'roomNumber roomType floor price status')
      .populate('property', 'name');

    return sendSuccess(res, 201, 'Penghuni berhasil ditambahkan.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/tenants/:id
 */
const updateTenant = async (req, res, next) => {
  try {
    const tenant = await Tenant.findById(req.params.id);
    if (!tenant) {
      return next(new AppError('Data penghuni tidak ditemukan.', 404));
    }

    const {
      fullName,
      email,
      phone,
      identityNumber,
      room: newRoomId,
      checkInDate,
      checkOutDate,
      monthlyRent,
      status,
      emergencyContact,
    } = req.body;

    const oldRoomId = tenant.room ? String(tenant.room) : null;
    const oldStatus = tenant.status;
    const nextStatus = status !== undefined ? status : tenant.status;

    if (newRoomId !== undefined && String(newRoomId || '') !== String(oldRoomId || '')) {
      // Free previous room
      if (oldRoomId) {
        await Room.findByIdAndUpdate(oldRoomId, { status: 'Kosong' });
      }

      if (newRoomId) {
        const nextRoom = await Room.findById(newRoomId).populate('property', 'name');
        if (!nextRoom) {
          return next(new AppError('Kamar tujuan tidak ditemukan.', 404));
        }
        if (nextStatus === 'Aktif' && nextRoom.status === 'Terisi') {
          const occupant = await Tenant.findOne({
            room: nextRoom._id,
            status: 'Aktif',
            _id: { $ne: tenant._id },
          });
          if (occupant) {
            return next(
              new AppError(`Kamar ${nextRoom.roomNumber} sudah ditempati oleh ${occupant.fullName}.`, 400)
            );
          }
        }

        tenant.room = nextRoom._id;
        tenant.property = nextRoom.property?._id || nextRoom.property;
        const resolvedRent = monthlyRent !== undefined ? Number(monthlyRent) : nextRoom.price;

        tenant.rentalHistory.push({
          roomNumber: nextRoom.roomNumber,
          propertyName: nextRoom.property?.name || '',
          checkInDate: checkInDate ? new Date(checkInDate) : new Date(),
          checkOutDate: checkOutDate ? new Date(checkOutDate) : null,
          monthlyRent: resolvedRent,
          notes: 'Pindah / penugasan kamar',
        });

        if (nextStatus === 'Aktif') {
          nextRoom.status = 'Terisi';
          await nextRoom.save();
        } else if (nextStatus === 'Menunggu') {
          nextRoom.status = 'Dipesan';
          await nextRoom.save();
        }
      } else {
        tenant.room = null;
      }
    } else if (tenant.room && status !== undefined && status !== oldStatus) {
      if (status === 'Keluar') {
        await Room.findByIdAndUpdate(tenant.room, { status: 'Kosong' });
        if (!checkOutDate && !tenant.checkOutDate) {
          tenant.checkOutDate = new Date();
        }
        if (tenant.rentalHistory.length > 0) {
          const lastEntry = tenant.rentalHistory[tenant.rentalHistory.length - 1];
          if (!lastEntry.checkOutDate) {
            lastEntry.checkOutDate = new Date();
          }
        }
      } else if (status === 'Aktif') {
        await Room.findByIdAndUpdate(tenant.room, { status: 'Terisi' });
      }
    }

    if (fullName !== undefined) tenant.fullName = String(fullName).trim();
    if (email !== undefined) tenant.email = String(email).toLowerCase().trim();
    if (phone !== undefined) tenant.phone = String(phone).trim();
    if (identityNumber !== undefined) tenant.identityNumber = String(identityNumber).trim();
    if (checkInDate !== undefined) tenant.checkInDate = new Date(checkInDate);
    if (checkOutDate !== undefined) tenant.checkOutDate = checkOutDate ? new Date(checkOutDate) : null;
    if (monthlyRent !== undefined) tenant.monthlyRent = Number(monthlyRent);
    if (status !== undefined) tenant.status = status;
    if (emergencyContact !== undefined) tenant.emergencyContact = String(emergencyContact).trim();

    await tenant.save();
    const populated = await Tenant.findById(tenant._id)
      .populate('room', 'roomNumber roomType floor price status')
      .populate('property', 'name');

    return sendSuccess(res, 200, 'Data penghuni berhasil diperbarui.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/tenants/:id
 */
const deleteTenant = async (req, res, next) => {
  try {
    const tenant = await Tenant.findById(req.params.id);
    if (!tenant) {
      return next(new AppError('Data penghuni tidak ditemukan.', 404));
    }

    if (tenant.room && tenant.status === 'Aktif') {
      await Room.findByIdAndUpdate(tenant.room, { status: 'Kosong' });
    }

    await Tenant.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'Data penghuni berhasil dihapus.', null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTenants,
  getTenantById,
  createTenant,
  updateTenant,
  deleteTenant,
};

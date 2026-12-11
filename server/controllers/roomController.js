const Room = require('../models/Room');
const Property = require('../models/Property');
const Tenant = require('../models/Tenant');
const { AppError, sendSuccess } = require('../utils/response');

const normalizeFacilities = (facilities) => {
  if (Array.isArray(facilities)) {
    return facilities.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof facilities === 'string') {
    return facilities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * GET /api/rooms
 * Supports search, status filter, roomType filter, property filter, sorting, pagination.
 */
const getRooms = async (req, res, next) => {
  try {
    const {
      search = '',
      status = 'all',
      roomType = 'all',
      property = 'all',
      sortBy = 'roomNumber',
      sortOrder = 'asc',
      page = 1,
      limit = 50,
    } = req.query;

    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (roomType && roomType !== 'all') {
      filter.roomType = roomType;
    }

    if (property && property !== 'all') {
      filter.property = property;
    }

    if (search && String(search).trim() !== '') {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ roomNumber: regex }, { roomType: regex }, { description: regex }];
    }

    const allowedSortFields = ['roomNumber', 'price', 'floor', 'status', 'createdAt'];
    const safeSortField = allowedSortFields.includes(sortBy) ? sortBy : 'roomNumber';
    const safeSortOrder = sortOrder === 'desc' ? -1 : 1;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [rooms, total] = await Promise.all([
      Room.find(filter)
        .populate('property', 'name address')
        .sort({ [safeSortField]: safeSortOrder })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Room.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Data kamar berhasil diambil.', rooms, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/rooms/:id
 */
const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id).populate(
      'property',
      'name address managerName managerContact facilities'
    );

    if (!room) {
      return next(new AppError('Kamar tidak ditemukan.', 404));
    }

    let currentTenant = null;
    if (req.user && ['owner', 'admin'].includes(req.user.role)) {
      currentTenant = await Tenant.findOne({ room: room._id, status: 'Aktif' }).select(
        'fullName phone email checkInDate monthlyRent status'
      );
    }

    return sendSuccess(res, 200, 'Detail kamar berhasil diambil.', {
      ...room.toObject(),
      currentTenant,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/rooms
 */
const createRoom = async (req, res, next) => {
  try {
    const {
      roomNumber,
      property,
      roomType,
      price,
      floor,
      areaSize,
      facilities,
      description,
      photoUrl,
      status,
    } = req.body;

    if (!roomNumber || !property || !roomType || price === undefined || floor === undefined || !areaSize) {
      return next(
        new AppError('Nomor kamar, properti, tipe kamar, harga sewa, lantai, dan luas kamar wajib diisi.', 400)
      );
    }

    const propertyDoc = await Property.findById(property);
    if (!propertyDoc) {
      return next(new AppError('Properti kos yang dipilih tidak ditemukan.', 404));
    }

    const numericPrice = Number(price);
    const numericFloor = Number(floor);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return next(new AppError('Harga sewa harus berupa angka valid minimal 0.', 400));
    }
    if (Number.isNaN(numericFloor) || numericFloor < 1) {
      return next(new AppError('Lantai kamar harus berupa angka minimal 1.', 400));
    }

    const room = await Room.create({
      roomNumber: String(roomNumber).trim(),
      property,
      roomType,
      price: numericPrice,
      floor: numericFloor,
      areaSize: String(areaSize).trim(),
      facilities: normalizeFacilities(facilities),
      description: description ? String(description).trim() : '',
      photoUrl: photoUrl ? String(photoUrl).trim() : '',
      status: status || 'Kosong',
    });

    const populated = await Room.findById(room._id).populate('property', 'name address');
    return sendSuccess(res, 201, 'Kamar berhasil ditambahkan.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/rooms/:id
 */
const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return next(new AppError('Kamar tidak ditemukan.', 404));
    }

    const {
      roomNumber,
      property,
      roomType,
      price,
      floor,
      areaSize,
      facilities,
      description,
      photoUrl,
      status,
    } = req.body;

    if (property !== undefined) {
      const propertyDoc = await Property.findById(property);
      if (!propertyDoc) {
        return next(new AppError('Properti kos yang dipilih tidak ditemukan.', 404));
      }
      room.property = property;
    }

    if (roomNumber !== undefined) room.roomNumber = String(roomNumber).trim();
    if (roomType !== undefined) room.roomType = roomType;
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return next(new AppError('Harga sewa harus berupa angka valid minimal 0.', 400));
      }
      room.price = numericPrice;
    }
    if (floor !== undefined) {
      const numericFloor = Number(floor);
      if (Number.isNaN(numericFloor) || numericFloor < 1) {
        return next(new AppError('Lantai kamar harus berupa angka minimal 1.', 400));
      }
      room.floor = numericFloor;
    }
    if (areaSize !== undefined) room.areaSize = String(areaSize).trim();
    if (facilities !== undefined) room.facilities = normalizeFacilities(facilities);
    if (description !== undefined) room.description = String(description).trim();
    if (photoUrl !== undefined) room.photoUrl = String(photoUrl).trim();
    if (status !== undefined) room.status = status;

    await room.save();
    const populated = await Room.findById(room._id).populate('property', 'name address');
    return sendSuccess(res, 200, 'Data kamar berhasil diperbarui.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/rooms/:id
 */
const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return next(new AppError('Kamar tidak ditemukan.', 404));
    }

    const activeTenant = await Tenant.findOne({ room: room._id, status: 'Aktif' });
    if (activeTenant) {
      return next(
        new AppError(
          `Kamar ${room.roomNumber} tidak dapat dihapus karena masih ditempati oleh ${activeTenant.fullName}.`,
          400
        )
      );
    }

    await Room.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'Kamar berhasil dihapus.', null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
};

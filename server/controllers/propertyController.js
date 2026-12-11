const Property = require('../models/Property');
const Room = require('../models/Room');
const { AppError, sendSuccess } = require('../utils/response');

/**
 * GET /api/properties
 */
const getProperties = async (req, res, next) => {
  try {
    const properties = await Property.find()
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();

    const roomStats = await Room.aggregate([
      {
        $group: {
          _id: '$property',
          totalRooms: { $sum: 1 },
          occupiedRooms: {
            $sum: { $cond: [{ $eq: ['$status', 'Terisi'] }, 1, 0] },
          },
          emptyRooms: {
            $sum: { $cond: [{ $eq: ['$status', 'Kosong'] }, 1, 0] },
          },
          maintenanceRooms: {
            $sum: { $cond: [{ $eq: ['$status', 'Maintenance'] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = new Map(roomStats.map((item) => [String(item._id), item]));
    const enriched = properties.map((prop) => {
      const stats = statsMap.get(String(prop._id)) || {
        totalRooms: 0,
        occupiedRooms: 0,
        emptyRooms: 0,
        maintenanceRooms: 0,
      };
      return { ...prop, stats };
    });

    return sendSuccess(res, 200, 'Data properti kos berhasil diambil.', enriched);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/properties/:id
 */
const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate('owner', 'name email phone');
    if (!property) {
      return next(new AppError('Properti kos tidak ditemukan.', 404));
    }
    return sendSuccess(res, 200, 'Detail properti kos berhasil diambil.', property);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/properties
 */
const createProperty = async (req, res, next) => {
  try {
    const { name, address, description, facilities, managerName, managerContact, photoUrl } = req.body;

    if (!name || !address || !managerContact) {
      return next(new AppError('Nama properti, alamat, dan kontak pengelola wajib diisi.', 400));
    }

    const parsedFacilities = Array.isArray(facilities)
      ? facilities.map((f) => String(f).trim()).filter(Boolean)
      : typeof facilities === 'string'
      ? facilities
          .split(',')
          .map((f) => f.trim())
          .filter(Boolean)
      : [];

    const property = await Property.create({
      name: String(name).trim(),
      address: String(address).trim(),
      description: description ? String(description).trim() : '',
      facilities: parsedFacilities,
      managerName: managerName ? String(managerName).trim() : req.user.name,
      managerContact: String(managerContact).trim(),
      photoUrl: photoUrl ? String(photoUrl).trim() : '',
      owner: req.user._id,
    });

    return sendSuccess(res, 201, 'Properti kos berhasil ditambahkan.', property);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/properties/:id
 */
const updateProperty = async (req, res, next) => {
  try {
    const { name, address, description, facilities, managerName, managerContact, photoUrl } = req.body;

    const property = await Property.findById(req.params.id);
    if (!property) {
      return next(new AppError('Properti kos tidak ditemukan.', 404));
    }

    if (name !== undefined) property.name = String(name).trim();
    if (address !== undefined) property.address = String(address).trim();
    if (description !== undefined) property.description = String(description).trim();
    if (managerName !== undefined) property.managerName = String(managerName).trim();
    if (managerContact !== undefined) property.managerContact = String(managerContact).trim();
    if (photoUrl !== undefined) property.photoUrl = String(photoUrl).trim();
    if (facilities !== undefined) {
      property.facilities = Array.isArray(facilities)
        ? facilities.map((f) => String(f).trim()).filter(Boolean)
        : String(facilities)
            .split(',')
            .map((f) => f.trim())
            .filter(Boolean);
    }

    await property.save();
    return sendSuccess(res, 200, 'Data properti kos berhasil diperbarui.', property);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/properties/:id
 */
const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return next(new AppError('Properti kos tidak ditemukan.', 404));
    }

    const linkedRoomsCount = await Room.countDocuments({ property: property._id });
    if (linkedRoomsCount > 0) {
      return next(
        new AppError(
          `Properti tidak dapat dihapus karena masih memiliki ${linkedRoomsCount} kamar terdaftar.`,
          400
        )
      );
    }

    await Property.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'Properti kos berhasil dihapus.', null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
};

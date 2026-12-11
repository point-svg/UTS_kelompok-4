const express = require('express');
const {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getRooms);
router.get('/:id', getRoomById);
router.post('/', authorize('owner', 'admin'), createRoom);
router.put('/:id', authorize('owner', 'admin'), updateRoom);
router.delete('/:id', authorize('owner', 'admin'), deleteRoom);

module.exports = router;

const express = require('express');
const {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getAnnouncements);
router.post('/', authorize('owner', 'admin'), createAnnouncement);
router.put('/:id', authorize('owner', 'admin'), updateAnnouncement);
router.delete('/:id', authorize('owner', 'admin'), deleteAnnouncement);

module.exports = router;

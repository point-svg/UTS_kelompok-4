const express = require('express');
const {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
} = require('../controllers/propertyController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getProperties);
router.get('/:id', getPropertyById);
router.post('/', authorize('owner'), createProperty);
router.put('/:id', authorize('owner', 'admin'), updateProperty);
router.delete('/:id', authorize('owner'), deleteProperty);

module.exports = router;

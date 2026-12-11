const express = require('express');
const {
  getPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getPayments);
router.get('/:id', getPaymentById);
router.post('/', authorize('owner', 'admin'), createPayment);
router.put('/:id', updatePayment);
router.delete('/:id', authorize('owner', 'admin'), deletePayment);

module.exports = router;

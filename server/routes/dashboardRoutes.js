const express = require('express');
const {
  getOwnerDashboard,
  getAdminDashboard,
  getTenantDashboard,
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/owner', authorize('owner'), getOwnerDashboard);
router.get('/admin', authorize('owner', 'admin'), getAdminDashboard);
router.get('/tenant', authorize('tenant'), getTenantDashboard);

module.exports = router;

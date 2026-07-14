const express = require('express');
const {
  createAgent,
  assignComplaint,
  getAllUsers,
  updateUserStatus,
  getAnalytics,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('ADMIN'));

router.post('/agents', createAgent);
router.put('/complaints/:id/assign', assignComplaint);
router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/analytics', getAnalytics);

module.exports = router;

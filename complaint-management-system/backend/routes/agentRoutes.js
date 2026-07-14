const express = require('express');
const {
  getAgentDashboard,
  updateAvailability,
  getAllAgents,
} = require('../controllers/agentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/dashboard', authorize('AGENT'), getAgentDashboard);
router.put('/availability', authorize('AGENT'), updateAvailability);
router.get('/', authorize('ADMIN'), getAllAgents);

module.exports = router;

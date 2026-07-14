const express = require('express');
const { submitFeedback, getAgentFeedback } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', authorize('USER'), submitFeedback);
router.get('/agent/:agentId', authorize('ADMIN', 'AGENT'), getAgentFeedback);

module.exports = router;

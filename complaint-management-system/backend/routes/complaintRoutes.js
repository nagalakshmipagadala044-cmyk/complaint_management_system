const express = require('express');
const { body } = require('express-validator');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  addMessage,
  deleteComplaint,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getComplaints)
  .post(
    authorize('USER'),
    [
      body('title').notEmpty().withMessage('Title is required'),
      body('description').notEmpty().withMessage('Description is required'),
      body('category')
        .isIn(['BILLING', 'TECHNICAL', 'SERVICE', 'PRODUCT', 'STAFF_BEHAVIOR', 'OTHER'])
        .withMessage('Invalid category'),
    ],
    createComplaint
  );

router
  .route('/:id')
  .get(getComplaintById)
  .delete(authorize('ADMIN'), deleteComplaint);

router.put('/:id/status', authorize('AGENT', 'ADMIN'), updateComplaintStatus);
router.post('/:id/messages', addMessage);

module.exports = router;

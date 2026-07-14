const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');
const Agent = require('../models/Agent');

// @desc    Submit feedback for a resolved complaint
// @route   POST /api/feedback
// @access  Private (USER)
const submitFeedback = async (req, res, next) => {
  try {
    const { complaintId, rating, comment } = req.body;

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to give feedback for this complaint' });
    }

    if (complaint.status !== 'RESOLVED' && complaint.status !== 'CLOSED') {
      return res.status(400).json({ success: false, message: 'Feedback can only be given after resolution' });
    }

    const existing = await Feedback.findOne({ complaint: complaintId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Feedback already submitted for this complaint' });
    }

    const feedback = await Feedback.create({
      complaint: complaintId,
      user: req.user._id,
      agent: complaint.agent,
      rating,
      comment,
    });

    // Update agent's average rating
    if (complaint.agent) {
      const agentFeedbacks = await Feedback.find({ agent: complaint.agent });
      const avg =
        agentFeedbacks.reduce((sum, f) => sum + f.rating, 0) / agentFeedbacks.length;
      await Agent.findOneAndUpdate({ user: complaint.agent }, { averageRating: avg });
    }

    complaint.status = 'CLOSED';
    await complaint.save();

    res.status(201).json({ success: true, feedback });
  } catch (error) {
    next(error);
  }
};

// @desc    Get feedback for a specific agent
// @route   GET /api/feedback/agent/:agentId
// @access  Private (ADMIN, AGENT)
const getAgentFeedback = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find({ agent: req.params.agentId })
      .populate('user', 'name')
      .populate('complaint', 'title')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: feedbacks.length, feedbacks });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitFeedback, getAgentFeedback };

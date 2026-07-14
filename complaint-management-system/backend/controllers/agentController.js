const Agent = require('../models/Agent');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');

// @desc    Get logged-in agent's dashboard data (assigned complaints + stats)
// @route   GET /api/agents/dashboard
// @access  Private (AGENT)
const getAgentDashboard = async (req, res, next) => {
  try {
    const agentDoc = await Agent.findOne({ user: req.user._id });
    if (!agentDoc) {
      return res.status(404).json({ success: false, message: 'Agent profile not found' });
    }

    const complaints = await Complaint.find({ agent: req.user._id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    const feedbacks = await Feedback.find({ agent: req.user._id });
    const avgRating = feedbacks.length
      ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length
      : 0;

    res.json({
      success: true,
      stats: {
        totalAssigned: complaints.length,
        open: complaints.filter((c) => c.status === 'ASSIGNED' || c.status === 'OPEN').length,
        inProgress: complaints.filter((c) => c.status === 'IN_PROGRESS').length,
        resolved: complaints.filter((c) => c.status === 'RESOLVED').length,
        averageRating: avgRating.toFixed(1),
      },
      complaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle agent availability
// @route   PUT /api/agents/availability
// @access  Private (AGENT)
const updateAvailability = async (req, res, next) => {
  try {
    const { isAvailable } = req.body;
    const agentDoc = await Agent.findOneAndUpdate(
      { user: req.user._id },
      { isAvailable },
      { new: true }
    );
    res.json({ success: true, agent: agentDoc });
  } catch (error) {
    next(error);
  }
};

// @desc    List all agents (admin use)
// @route   GET /api/agents
// @access  Private (ADMIN)
const getAllAgents = async (req, res, next) => {
  try {
    const agents = await Agent.find()
      .populate('user', 'name email specialization isActive')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: agents.length, agents });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAgentDashboard, updateAvailability, getAllAgents };

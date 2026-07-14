const User = require('../models/User');
const Agent = require('../models/Agent');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');
const sendEmail = require('../utils/sendEmail');

// @desc    Create a new agent account
// @route   POST /api/admin/agents
// @access  Private (ADMIN)
const createAgent = async (req, res, next) => {
  try {
    const { name, email, password, phone, specialization, department } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'AGENT',
      specialization,
    });

    const agent = await Agent.create({
      user: user._id,
      department: department || 'GENERAL',
    });

    await sendEmail({
      to: user.email,
      subject: 'Agent Account Created',
      html: `<p>Hi ${user.name}, your agent account has been created. You can log in using your registered email.</p>`,
    });

    res.status(201).json({ success: true, user, agent });
  } catch (error) {
    next(error);
  }
};

// @desc    Manually assign/reassign a complaint to an agent
// @route   PUT /api/admin/complaints/:id/assign
// @access  Private (ADMIN)
const assignComplaint = async (req, res, next) => {
  try {
    const { agentId } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Remove from previous agent's list
    if (complaint.agent) {
      await Agent.findOneAndUpdate(
        { user: complaint.agent },
        { $pull: { assignedComplaints: complaint._id } }
      );
    }

    complaint.agent = agentId;
    complaint.status = 'ASSIGNED';
    await complaint.save();

    await Agent.findOneAndUpdate(
      { user: agentId },
      { $addToSet: { assignedComplaints: complaint._id } }
    );

    res.json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin management)
// @route   GET /api/admin/users
// @access  Private (ADMIN)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Activate/deactivate a user
// @route   PUT /api/admin/users/:id/status
// @access  Private (ADMIN)
const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    System analytics for admin dashboard
// @route   GET /api/admin/analytics
// @access  Private (ADMIN)
const getAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'USER' });
    const totalAgents = await User.countDocuments({ role: 'AGENT' });
    const totalComplaints = await Complaint.countDocuments();

    const statusBreakdown = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const categoryBreakdown = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const resolvedComplaints = await Complaint.find({
      status: 'RESOLVED',
      resolvedAt: { $ne: null },
    });

    const avgResolutionTimeHours =
      resolvedComplaints.length > 0
        ? resolvedComplaints.reduce((sum, c) => {
            const diff = (new Date(c.resolvedAt) - new Date(c.createdAt)) / (1000 * 60 * 60);
            return sum + diff;
          }, 0) / resolvedComplaints.length
        : 0;

    const feedbacks = await Feedback.find();
    const avgRating = feedbacks.length
      ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length
      : 0;

    const topAgents = await Agent.find()
      .populate('user', 'name email')
      .sort({ resolvedCount: -1 })
      .limit(5);

    res.json({
      success: true,
      analytics: {
        totalUsers,
        totalAgents,
        totalComplaints,
        statusBreakdown,
        categoryBreakdown,
        avgResolutionTimeHours: avgResolutionTimeHours.toFixed(1),
        avgRating: avgRating.toFixed(1),
        topAgents,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAgent,
  assignComplaint,
  getAllUsers,
  updateUserStatus,
  getAnalytics,
};

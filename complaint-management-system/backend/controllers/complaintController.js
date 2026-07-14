const { validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const Agent = require('../models/Agent');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// Intelligent complaint routing:
// Finds an available agent specialized in the complaint category with
// the fewest currently assigned (non-resolved) complaints. Falls back
// to any available agent with the lowest load if no specialist exists.
const autoAssignAgent = async (category) => {
  const agents = await Agent.find({ isAvailable: true }).populate('user', 'name email specialization role');

  if (!agents.length) return null;

  const specialists = agents.filter(
    (a) => a.user && a.user.specialization === category
  );

  const pool = specialists.length ? specialists : agents;

  pool.sort((a, b) => a.assignedComplaints.length - b.assignedComplaints.length);

  return pool[0];
};

// @desc    Create a new complaint (with intelligent routing)
// @route   POST /api/complaints
// @access  Private (USER)
const createComplaint = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, category, priority, attachments } = req.body;

    const complaint = await Complaint.create({
      title,
      description,
      category,
      priority,
      attachments,
      user: req.user._id,
    });

    // Intelligent routing - try to auto assign an agent
    const agentDoc = await autoAssignAgent(category);
    if (agentDoc) {
      complaint.agent = agentDoc.user._id;
      complaint.status = 'ASSIGNED';
      await complaint.save();

      agentDoc.assignedComplaints.push(complaint._id);
      await agentDoc.save();

      await sendEmail({
        to: agentDoc.user.email,
        subject: 'New Complaint Assigned',
        html: `<p>A new complaint "${complaint.title}" has been assigned to you.</p>`,
      });
    }

    await sendEmail({
      to: req.user.email,
      subject: 'Complaint Registered Successfully',
      html: `<p>Your complaint "${complaint.title}" has been registered. Current status: ${complaint.status}.</p>`,
    });

    res.status(201).json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaints (scoped by role: USER sees own, AGENT sees assigned, ADMIN sees all)
// @route   GET /api/complaints
// @access  Private
const getComplaints = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === 'USER') {
      filter.user = req.user._id;
    } else if (req.user.role === 'AGENT') {
      filter.agent = req.user._id;
    }
    // ADMIN sees all

    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;

    const complaints = await Complaint.find(filter)
      .populate('user', 'name email')
      .populate('agent', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: complaints.length, complaints });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('user', 'name email')
      .populate('agent', 'name email')
      .populate('messages.sender', 'name role');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Authorization check: users can only view their own; agents only assigned
    if (
      req.user.role === 'USER' &&
      complaint.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this complaint' });
    }
    if (
      req.user.role === 'AGENT' &&
      (!complaint.agent || complaint.agent._id.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this complaint' });
    }

    res.json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status / resolution (Agent/Admin)
// @route   PUT /api/complaints/:id/status
// @access  Private (AGENT, ADMIN)
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, resolutionNote } = req.body;

    const complaint = await Complaint.findById(req.params.id).populate('user', 'name email');
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (
      req.user.role === 'AGENT' &&
      (!complaint.agent || complaint.agent.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this complaint' });
    }

    complaint.status = status || complaint.status;
    if (resolutionNote) complaint.resolutionNote = resolutionNote;
    if (status === 'RESOLVED') {
      complaint.resolvedAt = new Date();

      // Update agent stats
      if (complaint.agent) {
        const agentDoc = await Agent.findOne({ user: complaint.agent });
        if (agentDoc) {
          agentDoc.resolvedCount += 1;
          await agentDoc.save();
        }
      }
    }

    await complaint.save();

    await sendEmail({
      to: complaint.user.email,
      subject: 'Complaint Status Updated',
      html: `<p>Your complaint "${complaint.title}" status changed to: ${complaint.status}.</p>`,
    });

    res.json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a message to complaint (real-time chat between user & agent)
// @route   POST /api/complaints/:id/messages
// @access  Private (USER, AGENT, ADMIN)
const addMessage = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Message text is required' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (
      req.user.role === 'USER' &&
      complaint.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (
      req.user.role === 'AGENT' &&
      (!complaint.agent || complaint.agent.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    complaint.messages.push({
      sender: req.user._id,
      senderRole: req.user.role,
      text: text.trim(),
    });

    await complaint.save();

    res.status(201).json({ success: true, messages: complaint.messages });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a complaint (admin only, e.g. spam/invalid)
// @route   DELETE /api/complaints/:id
// @access  Private (ADMIN)
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    await complaint.deleteOne();
    res.json({ success: true, message: 'Complaint deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  addMessage,
  deleteComplaint,
};

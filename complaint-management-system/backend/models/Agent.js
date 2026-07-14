const mongoose = require('mongoose');

// Maps an agent (User with role AGENT) to their assigned complaints
// and tracks performance stats used by the Admin Analytics Dashboard.
const agentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    department: {
      type: String,
      default: 'GENERAL',
    },
    assignedComplaints: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Complaint',
      },
    ],
    resolvedCount: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

agentSchema.index({ user: 1 });

module.exports = mongoose.model('Agent', agentSchema);

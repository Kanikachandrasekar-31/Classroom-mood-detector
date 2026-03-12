const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    sessionName: { type: String, required: true, trim: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    startTime: { type: Date, default: null },
    endTime: { type: Date, default: null },
    isActive: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', sessionSchema);

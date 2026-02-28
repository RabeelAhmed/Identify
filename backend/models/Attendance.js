const mongoose = require('mongoose');

const attendanceSchema = mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Student',
    },
    date: {
      type: String, // e.g., 'YYYY-MM-DD'
      required: true,
    },
    time: {
      type: String, // e.g., 'HH:mm:ss'
      required: true,
    },
    status: {
      type: String,
      enum: ['Present', 'Late', 'Absent'],
      default: 'Present',
    },
    confidenceScore: {
      type: Number,
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Attendance', attendanceSchema);

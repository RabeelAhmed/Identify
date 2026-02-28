const Attendance = require('../models/Attendance');
const UnknownFace = require('../models/UnknownFace');
const AuditLog = require('../models/AuditLog');
const Student = require('../models/Student');

// @desc    Get Dashboard Analytics Data
// @route   GET /api/analytics/dashboard
// @access  Private (Admin/Teacher)
const getDashboardData = async (req, res) => {
  try {
    // Basic numbers: total students, today's present count, unknown faces
    const totalStudents = await Student.countDocuments();
    
    const todayStr = new Date().toISOString().split('T')[0];
    const todayAttendances = await Attendance.find({ date: todayStr });
    
    const presentToday = todayAttendances.filter(a => a.status === 'Present' || a.status === 'Late').length;
    const lateToday = todayAttendances.filter(a => a.status === 'Late').length;

    const unknownFacesCount = await UnknownFace.countDocuments();

    // Group by status for pie chart
    const statusCounts = {
      Present: presentToday - lateToday,
      Late: lateToday,
      Absent: totalStudents - presentToday
    };

    res.json({
      totalStudents,
      presentToday,
      lateToday,
      unknownFacesCount,
      statusCounts
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all unknown faces
// @route   GET /api/analytics/unknown-faces
// @access  Private (Admin)
const getUnknownFaces = async (req, res) => {
  try {
    const faces = await UnknownFace.find().sort({ timestamp: -1 }).limit(100);
    res.json(faces);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get audit logs
// @route   GET /api/analytics/audit-logs
// @access  Private (Admin)
const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().populate('userId', 'name role').sort({ timestamp: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardData, getUnknownFaces, getAuditLogs };

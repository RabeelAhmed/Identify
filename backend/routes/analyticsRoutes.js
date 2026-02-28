const express = require('express');
const router = express.Router();
const { getDashboardData, getUnknownFaces, getAuditLogs } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/dashboard', protect, authorizeRoles('Admin', 'Teacher'), getDashboardData);
router.get('/unknown-faces', protect, authorizeRoles('Admin'), getUnknownFaces);
router.get('/audit-logs', protect, authorizeRoles('Admin'), getAuditLogs);

module.exports = router;

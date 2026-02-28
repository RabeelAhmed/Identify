const express = require('express');
const multer = require('multer');
const { markAttendance, getTodayAttendance, getMonthAttendance, getStudentAttendance } = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/mark', protect, upload.single('frame'), markAttendance);
router.get('/today', protect, getTodayAttendance);
router.get('/month', protect, getMonthAttendance);
router.get('/student/:id', protect, getStudentAttendance);

module.exports = router;

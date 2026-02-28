const express = require('express');
const multer = require('multer');
const { registerStudent, getStudents, getStudentById } = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Setup multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// Up to 10 images allowed
router.post('/register', protect, upload.array('images', 10), registerStudent);
router.get('/', protect, getStudents);
router.get('/:id', protect, getStudentById);

module.exports = router;

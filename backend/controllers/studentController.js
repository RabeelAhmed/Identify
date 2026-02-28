const Student = require('../models/Student');
const axios = require('axios');
const FormData = require('form-data');

const registerStudent = async (req, res) => {
  try {
    const { name, rollNo, className } = req.body;
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please upload face images' });
    }

    // Proxy images to AI model for training/encoding
    const formData = new FormData();
    formData.append('student_id', rollNo);
    req.files.forEach((file, index) => {
      formData.append('files', file.buffer, {
        filename: file.originalname || `image_${index}.jpg`,
        contentType: file.mimetype,
      });
    });
    
    // Call Python API
    const aiResponse = await axios.post('http://127.0.0.1:8000/train', formData, {
      headers: { ...formData.getHeaders() }
    });
    
    const faceEncoding = aiResponse.data.encoding;

    if (!faceEncoding) {
      return res.status(400).json({ message: 'Could not extract face encodings' });
    }

    const studentExists = await Student.findOne({ rollNo });
    if (studentExists) {
      return res.status(400).json({ message: 'Student with this roll number already exists' });
    }

    const student = await Student.create({
      name,
      rollNo,
      className,
      faceEncoding,
      // For a real app, you'd upload images to S3/Cloudinary. Currently just tracking names.
      images: req.files.map(f => f.originalname)
    });

    res.status(201).json(student);
  } catch (error) {
    console.error('Registration Error:', error.message);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

const getStudents = async (req, res) => {
  try {
    const students = await Student.find({}).select('-faceEncoding');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select('-faceEncoding');
    if (student) {
      res.json(student);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerStudent, getStudents, getStudentById };

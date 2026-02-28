const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const axios = require('axios');
const FormData = require('form-data');

const markAttendance = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No frame provided' });
    }

    const formData = new FormData();
    formData.append('file', req.file.buffer, {
      filename: 'frame.jpg',
      contentType: req.file.mimetype,
    });
    
    const students = await Student.find({});
    const knownEncodings = students.map(s => ({
      _id: s._id.toString(),
      encoding: s.faceEncoding
    }));
    formData.append('known_encodings', JSON.stringify(knownEncodings));

    const aiResponse = await axios.post('http://127.0.0.1:8000/recognize', formData, {
      headers: { ...formData.getHeaders() }
    });

    if (aiResponse.data.error) {
      return res.status(400).json({ message: aiResponse.data.error });
    }

    const recognizedFaces = aiResponse.data.recognized || []; 
    console.log("Recognized Faces from AI:", recognizedFaces);

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false }); 

    const results = [];

    // Convert the uploaded file buffer to a base64 Data URL for UnknownFace saving
    // Assuming the camera always sends standard jpeg frames as per frontend
    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

    const UnknownFace = require('../models/UnknownFace');
    const AuditLog = require('../models/AuditLog');

    for (const face of recognizedFaces) {
      if (face.student_id !== 'unknown') {
        const student = await Student.findOne({ rollNo: face.student_id });
        
        if (student) {
          const existing = await Attendance.findOne({
            studentId: student._id,
            date: todayStr
          });

          if (!existing) {
            const attendance = await Attendance.create({
              studentId: student._id,
              date: todayStr,
              time: timeStr,
              status: 'Present',
              confidenceScore: face.distance
            });
            results.push({
              ...(attendance.toObject ? attendance.toObject() : attendance),
              name: student.name
            });
          }
        } else {
          // Face recognized by AI but student document is deleted/missing in DB
          // Treat as Unknown Face Intruder
          await UnknownFace.create({
            imagePath: base64Image,
          });
          
          await AuditLog.create({
            action: 'Unknown Face Detected',
            details: `AI recognized rollNo: ${face.student_id}, but no matching student in DB. Possible deleted user.`
          });

          results.push({ name: 'Unknown', status: 'Blocked', distance: face.distance });
        }
      } else {
        // Face completely unknown to AI
        await UnknownFace.create({
          imagePath: base64Image,
        });

        await AuditLog.create({
          action: 'Unknown Face Detected',
          details: 'Scanned face did not match any known encoding in the AI model.'
        });

        results.push({ name: 'Unknown', status: 'Blocked', distance: face.distance });
      }
    }

    res.json({ message: 'Attendance marked', recognizedFaces, newAttendances: results });
  } catch (error) {
    console.error('Attendance Error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

const getTodayAttendance = async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const attendances = await Attendance.find({ date: todayStr }).populate('studentId', 'name rollNo className');
    res.json(attendances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMonthAttendance = async (req, res) => {
  try {
    const monthPrefix = new Date().toISOString().slice(0, 7);
    const attendances = await Attendance.find({ date: { $regex: `^${monthPrefix}` } }).populate('studentId', 'name rollNo');
    res.json(attendances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStudentAttendance = async (req, res) => {
  try {
    const attendances = await Attendance.find({ studentId: req.params.id }).sort({ date: -1 });
    res.json(attendances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { markAttendance, getTodayAttendance, getMonthAttendance, getStudentAttendance };

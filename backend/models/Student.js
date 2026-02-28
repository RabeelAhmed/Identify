const mongoose = require('mongoose');

const studentSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    rollNo: { type: String, required: true, unique: true },
    className: { type: String, required: true },
    images: [{ type: String }],
    faceEncoding: [{ type: Number }], // Python returns a list of 128 floats
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);

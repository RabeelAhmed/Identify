const mongoose = require('mongoose');

const unknownFaceSchema = mongoose.Schema(
  {
    imagePath: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UnknownFace', unknownFaceSchema);

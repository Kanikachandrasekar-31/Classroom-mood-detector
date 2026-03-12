const mongoose = require('mongoose');
const { VALID_EMOTIONS, VALID_MOODS } = require('../services/emotionMappingService');

const emotionDataSchema = new mongoose.Schema(
  {
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    emotion: { type: String, enum: VALID_EMOTIONS, required: true },
    mappedMood: { type: String, enum: VALID_MOODS, required: true },
    timestamp: { type: Date, default: Date.now, index: true }
  },
  { timestamps: false }
);

emotionDataSchema.index({ sessionId: 1, timestamp: 1 });

module.exports = mongoose.model('EmotionData', emotionDataSchema);

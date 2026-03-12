const EmotionData = require('../models/EmotionData');
const Session = require('../models/Session');
const asyncHandler = require('../utils/asyncHandler');
const createError = require('../utils/httpError');
const { mapEmotionToMood, VALID_EMOTIONS } = require('../services/emotionMappingService');
const { getSessionAnalytics } = require('../services/aggregationService');
const { env } = require('../config/env');
const { getIO } = require('../sockets/socket');

const submitEmotion = asyncHandler(async (req, res, next) => {
  const { sessionId, studentId, emotion } = req.body;

  if (!sessionId || !emotion) {
    return next(createError(400, 'sessionId and emotion are required'));
  }

  const session = await Session.findById(sessionId);
  if (!session) {
    return next(createError(404, 'Session not found'));
  }

  if (!session.isActive) {
    return next(createError(400, 'Session is not active'));
  }

  const normalizedEmotion = String(emotion).toLowerCase();
  if (!VALID_EMOTIONS.includes(normalizedEmotion)) {
    return next(createError(400, `Invalid emotion. Allowed: ${VALID_EMOTIONS.join(', ')}`));
  }

  const mappedMood = mapEmotionToMood(normalizedEmotion);
  if (!mappedMood) {
    return next(createError(400, 'Unable to map emotion to mood'));
  }

  let resolvedStudentId = studentId;
  if (req.user && req.user.role === 'student') {
    resolvedStudentId = req.user._id;
  }

  if (!resolvedStudentId) {
    return next(createError(400, 'studentId is required'));
  }

  const record = await EmotionData.create({
    sessionId,
    studentId: resolvedStudentId,
    emotion: normalizedEmotion,
    mappedMood,
    timestamp: new Date()
  });

  const analytics = await getSessionAnalytics(sessionId);

  const io = getIO();
  io.to(sessionId.toString()).emit('emotion_update', {
    sessionId,
    analytics
  });

  if (analytics.confusionPercent >= env.CONFUSION_THRESHOLD) {
    io.to(sessionId.toString()).emit('confusion_alert', {
      sessionId,
      confusionPercent: analytics.confusionPercent,
      threshold: env.CONFUSION_THRESHOLD,
      message: 'Confusion level high'
    });
  }

  res.status(201).json({
    message: 'Emotion data recorded',
    data: record,
    analytics
  });
});

module.exports = {
  submitEmotion
};

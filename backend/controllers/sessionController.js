const Session = require('../models/Session');
const asyncHandler = require('../utils/asyncHandler');
const createError = require('../utils/httpError');

const createSession = asyncHandler(async (req, res, next) => {
  const { sessionName } = req.body;

  if (!sessionName) {
    return next(createError(400, 'sessionName is required'));
  }

  const session = await Session.create({
    sessionName,
    teacherId: req.user._id
  });

  res.status(201).json(session);
});

const startSession = asyncHandler(async (req, res, next) => {
  const { sessionId } = req.body;

  if (!sessionId) {
    return next(createError(400, 'sessionId is required'));
  }

  const session = await Session.findById(sessionId);
  if (!session) {
    return next(createError(404, 'Session not found'));
  }

  if (session.teacherId.toString() !== req.user._id.toString()) {
    return next(createError(403, 'Not allowed to start this session'));
  }

  session.isActive = true;
  session.startTime = new Date();
  session.endTime = null;
  await session.save();

  res.json(session);
});

const endSession = asyncHandler(async (req, res, next) => {
  const { sessionId } = req.body;

  if (!sessionId) {
    return next(createError(400, 'sessionId is required'));
  }

  const session = await Session.findById(sessionId);
  if (!session) {
    return next(createError(404, 'Session not found'));
  }

  if (session.teacherId.toString() !== req.user._id.toString()) {
    return next(createError(403, 'Not allowed to end this session'));
  }

  session.isActive = false;
  session.endTime = new Date();
  await session.save();

  res.json(session);
});

const getSession = asyncHandler(async (req, res, next) => {
  const session = await Session.findById(req.params.id).populate('teacherId', 'name email');
  if (!session) {
    return next(createError(404, 'Session not found'));
  }

  res.json(session);
});

module.exports = {
  createSession,
  startSession,
  endSession,
  getSession
};

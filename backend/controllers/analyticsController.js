const Session = require('../models/Session');
const asyncHandler = require('../utils/asyncHandler');
const createError = require('../utils/httpError');
const { getSessionAnalytics } = require('../services/aggregationService');

const getSessionAnalyticsController = asyncHandler(async (req, res, next) => {
  const session = await Session.findById(req.params.id);
  if (!session) {
    return next(createError(404, 'Session not found'));
  }

  const analytics = await getSessionAnalytics(session._id);

  res.json({
    sessionId: session._id,
    sessionName: session.sessionName,
    isActive: session.isActive,
    ...analytics
  });
});

module.exports = {
  getSessionAnalyticsController
};

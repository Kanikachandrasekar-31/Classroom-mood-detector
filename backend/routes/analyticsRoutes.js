const express = require('express');
const { getSessionAnalyticsController } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/session/:id', protect, authorize('teacher'), getSessionAnalyticsController);

module.exports = router;

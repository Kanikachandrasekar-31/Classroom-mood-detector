const express = require('express');
const { createSession, startSession, endSession, getSession } = require('../controllers/sessionController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/create', protect, authorize('teacher'), createSession);
router.post('/start', protect, authorize('teacher'), startSession);
router.post('/end', protect, authorize('teacher'), endSession);
router.get('/:id', protect, getSession);

module.exports = router;

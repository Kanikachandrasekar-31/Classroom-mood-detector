const express = require('express');
const { submitEmotion } = require('../controllers/emotionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/submit', protect, submitEmotion);

module.exports = router;

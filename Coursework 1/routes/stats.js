const express = require('express');
const { getUsageStats } = require('../controllers/stats');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getUsageStats);

module.exports = router;

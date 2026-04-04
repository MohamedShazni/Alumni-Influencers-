const express = require('express');
const { placeBid, updateBid, getBidStatus } = require('../controllers/bid');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, placeBid);
router.put('/', protect, updateBid);
router.get('/status', protect, getBidStatus);

module.exports = router;

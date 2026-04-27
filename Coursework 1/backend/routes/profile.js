const express = require('express');
const { getMyProfile, upsertProfile, uploadProfileImage, getProfiles, getProfileByUserId } = require('../controllers/profile');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.route('/')
  .get(getProfiles)
  .post(protect, upsertProfile);

router.get('/me', protect, getMyProfile);
router.get('/user/:user_id', getProfileByUserId);

router.post('/upload-image', protect, upload.single('image'), uploadProfileImage);

module.exports = router;

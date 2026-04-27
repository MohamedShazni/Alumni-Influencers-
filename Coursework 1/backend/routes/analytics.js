const express = require('express');
const { 
  getSkillsGap, 
  getIndustrySectorDistribution, 
  getCommonJobTitles, 
  getTopEmployers, 
  getGeographicDistribution, 
  getCertificationsGrowth 
} = require('../controllers/analytics');
const { protect } = require('../middleware/auth');
const { requireApiKey, requirePermission } = require('../middleware/apiKey');

const router = express.Router();

// Apply auth and apiKey middleware to all routes in this file
router.use(protect);
router.use(requireApiKey);
router.use(requirePermission('read:analytics'));

router.get('/skills', getSkillsGap);
router.get('/industries', getIndustrySectorDistribution);
router.get('/job-titles', getCommonJobTitles);
router.get('/employers', getTopEmployers);
router.get('/geography', getGeographicDistribution);
router.get('/certifications', getCertificationsGrowth);

module.exports = router;

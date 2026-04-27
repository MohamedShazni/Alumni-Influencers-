const express = require('express');
const { getFeaturedAlumni } = require('../controllers/featured-alumni');

const router = express.Router();

router.get('/', getFeaturedAlumni);

module.exports = router;

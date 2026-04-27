const Profile = require('../models/Profile');

// Helper to match filters
const buildMatchStage = (req) => {
  const match = {};
  if (req.query.programme) {
    match['degrees.title'] = { $regex: req.query.programme, $options: 'i' };
  }
  if (req.query.graduationYear) {
    const start = new Date(`${req.query.graduationYear}-01-01`);
    const end = new Date(`${req.query.graduationYear}-12-31`);
    match['degrees.completionDate'] = { $gte: start, $lte: end };
  }
  if (req.query.industrySector) {
    match['industrySector'] = req.query.industrySector;
  }
  return match;
};

exports.getSkillsGap = async (req, res) => {
  try {
    const matchStage = buildMatchStage(req);
    const data = await Profile.aggregate([
      { $match: matchStage },
      { $unwind: '$skills' },
      { $group: { _id: '$skills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getIndustrySectorDistribution = async (req, res) => {
  try {
    const matchStage = buildMatchStage(req);
    const data = await Profile.aggregate([
      { $match: matchStage },
      { $group: { _id: '$industrySector', count: { $sum: 1 } } },
      { $match: { _id: { $ne: null } } },
      { $sort: { count: -1 } }
    ]);
    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getCommonJobTitles = async (req, res) => {
  try {
    const matchStage = buildMatchStage(req);
    const data = await Profile.aggregate([
      { $match: matchStage },
      { $unwind: '$employmentHistory' },
      { $group: { _id: '$employmentHistory.role', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getTopEmployers = async (req, res) => {
  try {
    const matchStage = buildMatchStage(req);
    const data = await Profile.aggregate([
      { $match: matchStage },
      { $unwind: '$employmentHistory' },
      { $group: { _id: '$employmentHistory.company', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getGeographicDistribution = async (req, res) => {
  try {
    const matchStage = buildMatchStage(req);
    const data = await Profile.aggregate([
      { $match: matchStage },
      { $group: { _id: '$location', count: { $sum: 1 } } },
      { $match: { _id: { $ne: null } } },
      { $sort: { count: -1 } }
    ]);
    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getCertificationsGrowth = async (req, res) => {
  try {
    const matchStage = buildMatchStage(req);
    const data = await Profile.aggregate([
      { $match: matchStage },
      { $unwind: '$certifications' },
      { $match: { 'certifications.completionDate': { $ne: null } } },
      { 
        $group: { 
          _id: { $year: '$certifications.completionDate' }, 
          count: { $sum: 1 } 
        } 
      },
      { $sort: { _id: 1 } }
    ]);
    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

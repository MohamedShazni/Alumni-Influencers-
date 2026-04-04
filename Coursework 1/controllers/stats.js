const ApiUsage = require('../models/ApiUsage');

exports.getUsageStats = async (req, res) => {
  try {
    const stats = await ApiUsage.find().populate('user', ['name', 'email', 'role']).sort('-timestamp');
    res.status(200).json({ success: true, count: stats.length, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

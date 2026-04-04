const User = require('../models/User');
const Profile = require('../models/Profile');
const Bid = require('../models/Bid');

exports.getFeaturedAlumni = async (req, res) => {
  try {
    // Find the single latest won bid (Alumni of the Day)
    const lastWonBid = await Bid.findOne({ status: 'won' }).sort('-createdAt');
    
    if (!lastWonBid) {
      return res.status(404).json({ success: false, error: 'No Alumni of the Day currently exists.' });
    }

    const profile = await Profile.findOne({ user: lastWonBid.alumni }).populate('user', ['name', 'email']);
    
    res.status(200).json({ success: true, count: 1, data: [profile] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

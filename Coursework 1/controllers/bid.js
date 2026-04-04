const Bid = require('../models/Bid');
const User = require('../models/User');
const Profile = require('../models/Profile');

exports.placeBid = async (req, res) => {
  try {
    const { amount } = req.body;
    const alumniId = req.user.id;

    if (req.user.role !== 'alumni') {
      return res.status(403).json({ success: false, error: 'Only alumni can place bids' });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Please provide a valid bid amount' });
    }

    // Checking Diversity Limits
    const profile = await Profile.findOne({ user: alumniId });
    if (!profile) {
      return res.status(404).json({ success: false, error: 'Please create an alumni profile before bidding' });
    }

    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const endOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);

    const bidsWonThisMonth = await Bid.countDocuments({
      alumni: alumniId,
      status: 'won',
      createdAt: { $gte: startOfMonth, $lte: endOfMonth }
    });

    const limit = profile.attendedUniversityEvent ? 4 : 3;

    if (bidsWonThisMonth >= limit) {
      return res.status(403).json({ success: false, error: `You have reached your limit of ${limit} Alumni of the Day wins this month.` });
    }

    // Check GLOBAL highest bid taking place today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const highestBid = await Bid.findOne({ 
      createdAt: { $gte: startOfDay }, 
      status: 'winning' 
    }).sort('-amount');

    let status = 'pending';
    if (!highestBid || amount > highestBid.amount) {
      status = 'winning';
      // Mark old highest bid as outbid
      if (highestBid) {
        highestBid.status = 'outbid';
        await highestBid.save();
      }
    } else {
      status = 'outbid';
    }

    const bid = await Bid.create({
      alumni: alumniId,
      amount,
      status
    });

    const feedback = status === 'winning' ? 'Winning' : 'Losing';
    res.status(200).json({ success: true, feedback, data: bid });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getBidStatus = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const bid = await Bid.findOne({ 
      alumni: req.user.id,
      createdAt: { $gte: startOfDay }
    }).sort('-createdAt');
    
    if (!bid) {
      return res.status(404).json({ success: false, error: 'You have no bids placed today' });
    }

    const feedback = bid.status === 'winning' ? 'Winning' : 'Losing';
    res.status(200).json({ success: true, feedback, data: bid });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateBid = async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Please provide a valid bid amount to increase to' });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const bid = await Bid.findOne({ 
      alumni: req.user.id,
      createdAt: { $gte: startOfDay }
    }).sort('-createdAt');

    if (!bid) {
      return res.status(404).json({ success: false, error: 'You have no active bid today to update' });
    }

    if (amount <= bid.amount) {
      return res.status(400).json({ success: false, error: 'You can only increase your bid amount' });
    }

    if (bid.status === 'won' || bid.status === 'lost') {
      return res.status(400).json({ success: false, error: 'Bidding has already closed for today' });
    }

    bid.amount = amount;

    const highestBid = await Bid.findOne({ 
      createdAt: { $gte: startOfDay }, 
      status: 'winning',
      _id: { $ne: bid._id }
    }).sort('-amount');

    if (!highestBid || amount > highestBid.amount) {
      bid.status = 'winning';
      if (highestBid) {
        highestBid.status = 'outbid';
        await highestBid.save();
      }
    } else {
      bid.status = 'outbid';
    }

    await bid.save();

    const feedback = bid.status === 'winning' ? 'Winning' : 'Losing';
    res.status(200).json({ success: true, feedback, data: bid });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const mongoose = require('mongoose');

const TokenBlacklistSchema = new mongoose.Schema({
  token: { type: String, required: true },
  createdAt: { type: Date, expires: '30d', default: Date.now } // document expires and is purged after 30 days automatically
});

module.exports = mongoose.model('TokenBlacklist', TokenBlacklistSchema);

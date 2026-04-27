const mongoose = require('mongoose');

const ApiUsageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  apiKey: { type: mongoose.Schema.Types.ObjectId, ref: 'ApiKey' },
  endpoint: { type: String, required: true },
  method: { type: String, required: true },
  ip: { type: String },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ApiUsage', ApiUsageSchema);

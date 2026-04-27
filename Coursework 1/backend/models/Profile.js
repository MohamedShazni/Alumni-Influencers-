const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bio: { type: String },
  linkedInUrl: { type: String },
  degrees: [{
    title: String,
    institution: String,
    url: String,
    completionDate: Date
  }],
  certifications: [{
    title: String,
    issuer: String,
    url: String,
    completionDate: Date
  }],
  licences: [{
    title: String,
    awardingBody: String,
    url: String,
    completionDate: Date
  }],
  courses: [{
    title: String,
    institution: String,
    url: String,
    completionDate: Date
  }],
  employmentHistory: [{
    company: String,
    role: String,
    startDate: Date,
    endDate: Date,
    current: { type: Boolean, default: false }
  }],
  profileImageUrl: { type: String, default: 'default.jpg' },
  attendedUniversityEvent: { type: Boolean, default: false },
  skills: [{ type: String }],
  industrySector: { type: String },
  location: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Profile', ProfileSchema);

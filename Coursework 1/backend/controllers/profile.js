const Profile = require('../models/Profile');

exports.getMyProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id }).populate('user', ['name', 'email', 'role']);
    
    if (!profile) {
      return res.status(404).json({ success: false, error: 'There is no profile for this user' });
    }
    
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.upsertProfile = async (req, res) => {
  try {
    const { bio, linkedInUrl, degrees, certifications, licences, courses, employmentHistory, skills, industrySector, location } = req.body;

    console.log(`Updating profile for user: ${req.user.id}`);
    console.log(`Request Body: ${JSON.stringify(req.body, null, 2)}`);

    const profileFields = {
      user: req.user.id,
      bio,
      linkedInUrl,
      degrees,
      certifications,
      licences,
      courses,
      employmentHistory,
      skills,
      industrySector,
      location
    };

    let profile = await Profile.findOneAndUpdate(
      { user: req.user.id },
      { $set: profileFields },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    console.error(`Profile Update Error: ${err.message}`);
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please upload an image file (jpg/jpeg/png)' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    
    let profile = await Profile.findOneAndUpdate(
      { user: req.user.id },
      { profileImageUrl: imageUrl },
      { new: true, upsert: true }
    );

    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getProfiles = async (req, res) => {
  try {
    const match = {};
    if (req.query.programme) {
      match['degrees.title'] = { $regex: req.query.programme, $options: 'i' };
    }
    if (req.query.graduationDate) {
      const start = new Date(`${req.query.graduationDate}-01-01`);
      const end = new Date(`${req.query.graduationDate}-12-31`);
      match['degrees.completionDate'] = { $gte: start, $lte: end };
    }
    if (req.query.industrySector) {
      match['industrySector'] = req.query.industrySector;
    }

    const profiles = await Profile.find(match).populate('user', ['name', 'email', 'role']);
    res.status(200).json({ success: true, count: profiles.length, data: profiles });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getProfileByUserId = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.params.user_id }).populate('user', ['name', 'email', 'role']);

    if (!profile) return res.status(404).json({ success: false, error: 'Profile not found' });

    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    if (err.kind == 'ObjectId') return res.status(404).json({ success: false, error: 'Profile not found' });
    res.status(500).json({ success: false, error: err.message });
  }
};

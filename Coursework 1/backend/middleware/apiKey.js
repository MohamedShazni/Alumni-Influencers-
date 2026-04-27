const ApiKey = require('../models/ApiKey');
const ApiUsage = require('../models/ApiUsage');

exports.requireApiKey = async (req, res, next) => {
  const key = req.headers['x-api-key'];

  if (!key) {
    return res.status(401).json({ success: false, error: 'API Key is required' });
  }

  try {
    const apiKeyDoc = await ApiKey.findOne({ key, isActive: true });

    if (!apiKeyDoc) {
      return res.status(403).json({ success: false, error: 'Invalid or inactive API Key' });
    }

    req.apiKey = apiKeyDoc;
    
    // Log API Key Usage
    try {
      await ApiUsage.create({
        user: req.user ? req.user.id : null,
        apiKey: apiKeyDoc._id,
        endpoint: req.originalUrl,
        method: req.method,
        ip: req.ip || req.connection?.remoteAddress,
      });
    } catch (err) {
      console.warn(`Failed to log API Key usage: ${err.message}`);
    }

    next();
  } catch (err) {
    console.error(`API Key Middleware Error: ${err.message}`);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};

exports.requirePermission = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.apiKey) {
      return res.status(401).json({ success: false, error: 'API Key is required to check permissions' });
    }

    if (!req.apiKey.permissions.includes(requiredPermission)) {
      return res.status(403).json({ 
        success: false, 
        error: `API Key lacks the required permission: ${requiredPermission}` 
      });
    }

    next();
  };
};

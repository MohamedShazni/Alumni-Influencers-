const jwt = require("jsonwebtoken");
const User = require("../models/User");
const TokenBlacklist = require("../models/TokenBlacklist");
const ApiUsage = require("../models/ApiUsage");

exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.headers.authorization) {
    console.warn(`Invalid Authorization Header Format: ${req.headers.authorization}`);
  } else {
    console.warn("No Authorization Header Found in request.");
  }

  if (!token) {
    return res
      .status(401)
      .json({ success: false, error: "Not authorized to access this route" });
  }

  const isBlacklisted = await TokenBlacklist.findOne({ token });
  if (isBlacklisted) {
    console.warn(`Token is blacklisted: ${token.substring(0, 10)}...`);
    return res
      .status(401)
      .json({
        success: false,
        error: "Token has been revoked. Please log in again.",
      });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      console.error(`User not found for ID: ${decoded.id}`);
      return res
        .status(401)
        .json({ success: false, error: "User not found. Please log in again." });
    }

    // Track API Usage (non-blocking)
    try {
      await ApiUsage.create({
        user: req.user.id,
        endpoint: req.originalUrl,
        method: req.method,
        ip: req.ip || req.connection?.remoteAddress,
      });
    } catch (apiErr) {
      console.warn(`Failed to log API usage: ${apiErr.message}`);
    }

    next();
  } catch (err) {
    console.error(`Authentication Error: ${err.message}`);
    return res
      .status(401)
      .json({ success: false, error: "Not authorized to access this route" });
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({
          success: false,
          error: `User role ${req.user.role} is not authorized to access this route`,
        });
    }
    next();
  };
};

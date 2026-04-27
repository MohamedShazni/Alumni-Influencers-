const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Profile = require("../models/Profile");
const TokenBlacklist = require("../models/TokenBlacklist");
const sendEmail = require("../utils/sendEmail");

const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });

  res.status(statusCode).json({ success: true, token });
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (
      !email.endsWith("@westminster.ac.uk") &&
      !email.endsWith("@iit.ac.lk")
    ) {
      return res.status(400).json({
        success: false,
        error:
          "Please register with a valid university email address (@westminster.ac.uk or @iit.ac.lk)",
      });
    }

    const userParts = { name, email, password, role };
    const user = await User.create(userParts);

    // Create profile for user
    await Profile.create({ user: user._id });

    // Create verification token
    const verifyToken = user.getVerificationToken();
    await user.save({ validateBeforeSave: false });

    // Send email
    const verifyUrl = `${req.protocol}://${req.get("host")}/auth/verifyemail/${verifyToken}`;
    const message = `Please confirm your email by clicking the link: \n\n ${verifyUrl}`;
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
        <h2 style="color: #333;">Welcome to Alumni Network!</h2>
        <p>Thank you for registering. Please confirm your email by clicking the button below:</p>
        <a href="${verifyUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 5px;">Verify Email</a>
        <p style="margin-top: 20px; font-size: 12px; color: #777;">If you did not request this, please ignore this email.</p>
        <p style="font-size: 12px; color: #777;">Link: ${verifyUrl}</p>
      </div>
    `;

    console.log(`Sending verification email to: ${user.email}`);

    try {
      await sendEmail({
        email: user.email,
        subject: "Email Verification",
        message,
        html,
      });
      res.status(200).json({ success: true, data: "Verification email sent" });
    } catch (err) {
      user.verificationToken = undefined;
      await user.save({ validateBeforeSave: false });
      return res
        .status(500)
        .json({ success: false, error: "Email could not be sent" });
    }
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const verificationToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");
    const user = await User.findOne({ verificationToken });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid verification token" });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res
      .status(200)
      .json({ success: true, message: "Email verified. You can now login." });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide an email and password",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid credentials" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid credentials" });
    }

    if (!user.isVerified) {
      return res.status(401).json({
        success: false,
        error: "Please verify your email first before logging in",
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, error: "There is no user with that email" });
    }

    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${req.protocol}://${req.get("host")}/auth/resetpassword/${resetToken}`;
    const message = `You requested a password reset. Please click the link to reset: \n\n ${resetUrl}`;
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p>You requested a password reset. Please click the button below to reset your password:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #28a745; color: #fff; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <p style="margin-top: 20px; font-size: 12px; color: #777;">This link will expire in 10 minutes.</p>
        <p style="font-size: 12px; color: #777;">Link: ${resetUrl}</p>
      </div>
    `;

    console.log(`Sending password reset email to: ${user.email}`);

    try {
      await sendEmail({
        email: user.email,
        subject: "Password reset token",
        message,
        html,
      });
      res
        .status(200)
        .json({ success: true, data: "Password reset email sent" });
    } catch (err) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      return res
        .status(500)
        .json({ success: false, error: "Email could not be sent" });
    }
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, error: "Invalid token" });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.logout = async (req, res) => {
  try {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (token) {
      const TokenBlacklist = require("../models/TokenBlacklist");
      await TokenBlacklist.create({ token });
    }

    res
      .status(200)
      .json({ success: true, data: "Logged out successfully. Token revoked." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

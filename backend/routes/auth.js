const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Organizer = require("../models/Organizer");
const Notification = require("../models/Notification");
const PasswordReset = require("../models/PasswordReset");
const crypto = require("crypto");
const sendMail = require("../utils/mailer");

const router = express.Router();

const createToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });
};

const validEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validPhone = (phone) => {
  return /^\d{10}$/.test(phone);
};

router.post("/register/user", async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword, city, state } =
      req.body;

    if (!name || !email || !phone || !password || !confirmPassword || !city || !state) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (!validEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    if (!validPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long"
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password and confirm password do not match"
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { phone }]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this email or phone number"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      city,
      state
    });

    const token = createToken(user._id, "user");

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        city: user.city,
        state: user.state,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post("/register/organizer", async (req, res) => {
  try {
    const {
      companyName,
      ownerName,
      email,
      phone,
      password,
      confirmPassword,
      city,
      state
    } = req.body;

    if (
      !companyName ||
      !ownerName ||
      !email ||
      !phone ||
      !password ||
      !confirmPassword ||
      !city ||
      !state
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (!validEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    if (!validPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long"
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password and confirm password do not match"
      });
    }

    const existingOrganizer = await Organizer.findOne({
      $or: [{ email: email.toLowerCase() }, { phone }]
    });

    if (existingOrganizer) {
      return res.status(409).json({
        success: false,
        message: "Organizer already exists with this email or phone number"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const organizer = await Organizer.create({
      companyName,
      ownerName,
      email,
      phone,
      password: hashedPassword,
      city,
      state
    });

    await Notification.create({
      recipientType: "admin",
      title: "New Organizer Registration",
      message: `${organizer.companyName} has registered and is waiting for approval`,
      type: "organizer"
    });

    return res.status(201).json({
      success: true,
      message: "Organizer registered successfully. Wait for admin approval.",
      organizer: {
        id: organizer._id,
        companyName: organizer.companyName,
        ownerName: organizer.ownerName,
        email: organizer.email,
        phone: organizer.phone,
        city: organizer.city,
        state: organizer.state,
        accountStatus: organizer.accountStatus
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post("/login/user", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const passwordMatched = await bcrypt.compare(password, user.password);

    if (!passwordMatched) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = createToken(user._id, "user");

    return res.status(200).json({
      success: true,
      message: "User login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        city: user.city,
        state: user.state,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post("/login/organizer", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const organizer = await Organizer.findOne({
      email: email.toLowerCase()
    });

    if (!organizer) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const passwordMatched = await bcrypt.compare(
      password,
      organizer.password
    );

    if (!passwordMatched) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (organizer.accountStatus === "pending") {
      return res.status(403).json({
        success: false,
        message: "Your account is pending admin approval"
      });
    }

    if (organizer.accountStatus === "rejected") {
      return res.status(403).json({
        success: false,
        message: organizer.rejectionReason || "Your account was rejected by admin"
      });
    }

    organizer.lastLogin = new Date();
    await organizer.save();

    const token = createToken(organizer._id, "organizer");

    return res.status(200).json({
      success: true,
      message: "Organizer login successful",
      token,
      organizer: {
        id: organizer._id,
        companyName: organizer.companyName,
        ownerName: organizer.ownerName,
        email: organizer.email,
        phone: organizer.phone,
        city: organizer.city,
        state: organizer.state,
        accountStatus: organizer.accountStatus
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post("/login/admin", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    if (
      email.toLowerCase() !== process.env.ADMIN_EMAIL.toLowerCase() ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password"
      });
    }

    const token = createToken("static-admin", "admin");

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        role: "admin"
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ---------- ORGANIZER APPROVAL STATUS ----------
router.post("/organizer-status", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const organizer = await Organizer.findOne({ email: email.toLowerCase().trim() });

    if (!organizer) {
      return res.status(404).json({
        success: false,
        message: "No organizer account found with this email"
      });
    }

    return res.status(200).json({
      success: true,
      companyName: organizer.companyName,
      accountStatus: organizer.accountStatus,
      rejectionReason: organizer.rejectionReason || ""
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// ---------- FORGOT PASSWORD (OTP) ----------
router.post("/forgot-password", async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email || !["user", "organizer"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Email and role (user/organizer) are required"
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const Model = role === "organizer" ? Organizer : User;
    const account = await Model.findOne({ email: cleanEmail });

    // Security: account mile ya na mile, same message
    const genericResponse = {
      success: true,
      message: "If this email is registered, a 6-digit OTP has been sent."
    };

    if (!account) {
      return res.status(200).json(genericResponse);
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = await bcrypt.hash(otp, 10);

    await PasswordReset.deleteMany({ email: cleanEmail, role });
    await PasswordReset.create({
      email: cleanEmail,
      role,
      otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    await sendMail({
      to: cleanEmail,
      subject: "Eventoria - Password reset OTP",
      text: `Your Eventoria OTP is ${otp}. It is valid for 10 minutes. If you did not request this, ignore this email.`
    });

    return res.status(200).json(genericResponse);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { email, role, otp, newPassword, confirmPassword } = req.body;

    if (!email || !["user", "organizer"].includes(role) || !otp || !newPassword || !confirmPassword) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long"
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password and confirm password do not match"
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const record = await PasswordReset.findOne({ email: cleanEmail, role });

    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or not requested. Please request a new OTP."
      });
    }

    if (record.attempts >= 5) {
      await PasswordReset.deleteOne({ _id: record._id });
      return res.status(429).json({
        success: false,
        message: "Too many wrong attempts. Please request a new OTP."
      });
    }

    const otpMatched = await bcrypt.compare(String(otp).trim(), record.otpHash);

    if (!otpMatched) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    const Model = role === "organizer" ? Organizer : User;
    const account = await Model.findOne({ email: cleanEmail });

    if (!account) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    account.password = await bcrypt.hash(newPassword, 10);
    await account.save();
    await PasswordReset.deleteOne({ _id: record._id });

    return res.status(200).json({
      success: true,
      message: "Password reset successful. Please login with your new password."
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

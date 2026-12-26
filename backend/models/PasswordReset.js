const mongoose = require("mongoose");

const passwordResetSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ["user", "organizer"], required: true },
    otpHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    // 10 minute baad document apne aap delete ho jayega
    expiresAt: { type: Date, required: true, index: { expires: 0 } }
  },
  { timestamps: true }
);

module.exports = mongoose.model("PasswordReset", passwordResetSchema);

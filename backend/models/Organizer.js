const mongoose = require("mongoose");

const organizerSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true
    },

    ownerName: {
      type: String,
      required: [true, "Owner name is required"],
      trim: true
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"]
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^\d{10}$/, "Phone number must contain exactly 10 digits"]
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"]
    },

    city: {
      type: String,
      required: [true, "City is required"],
      trim: true
    },

    state: {
      type: String,
      required: [true, "State is required"],
      trim: true
    },

    services: {
      type: String,
      trim: true
    },

    role: {
      type: String,
      default: "organizer",
      enum: ["organizer"]
    },

       accountStatus: {
      type: String,
      default: "pending",
      enum: ["pending", "approved", "rejected"]
    },

    rejectionReason: {
      type: String,
      default: "",
      trim: true
    },

    totalBookings: {
      type: Number,
      default: 0
    },

    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    totalReviews: {
      type: Number,
      default: 0
    },

    lastLogin: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Organizer", organizerSchema);
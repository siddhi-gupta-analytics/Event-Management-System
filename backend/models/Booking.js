const mongoose = require("mongoose");


const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },


    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organizer",
      required: true
    },


    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },


    userName: {
      type: String,
      required: [true, "User name is required"],
      trim: true
    },


    userEmail: {
      type: String,
      required: [true, "User email is required"],
      lowercase: true,
      trim: true
    },


    userPhone: {
      type: String,
      required: [true, "User phone number is required"],
      trim: true,
      match: [/^\d{10}$/, "Phone number must contain exactly 10 digits"]
    },


    eventDate: {
      type: Date,
      required: [true, "Event date is required"]
    },


    eventTime: {
      type: String,
      required: [true, "Event time is required"],
      trim: true
    },


    eventType: {
      type: String,
      required: [true, "Event type is required"],
      trim: true
    },


    totalPeople: {
      type: Number,
      required: [true, "Total people is required"],
      min: [1, "At least one person is required"]
    },


    budget: {
      type: Number,
      required: [true, "Budget is required"],
      min: [0, "Budget cannot be negative"]
    },


    area: {
      type: String,
      default: "",
      trim: true
    },


    cateringDetails: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Catering details cannot exceed 500 characters"]
    },


    finalAmount: {
      type: Number,
      default: 0,
      min: [0, "Final amount cannot be negative"]
    },


    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"]
    },


    bookingStatus: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "rejected",
        "completed",
        "cancellation_requested",
        "cancelled"
      ],
      default: "pending"
    },

    // Stores the bookingStatus value from just before the user requested
    // cancellation, so we can restore it if the organizer rejects the request
    statusBeforeCancellation: {
      type: String,
      enum: ["pending", "accepted"],
      default: null
    },

    cancellationReason: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Cancellation reason cannot exceed 500 characters"]
    },


    organizerReply: {
      type: String,
      default: "",
      trim: true
    },


    paymentMethod: {
      type: String,
      enum: ["cash", "upi", "not_decided"],
      default: "not_decided"
    },


    paymentStatus: {
      type: String,
      enum: ["pending", "submitted", "paid", "rejected"],
      default: "pending"
    },


    paymentReference: {
      type: String,
      default: "",
      trim: true,
      maxlength: [100, "Payment reference cannot exceed 100 characters"]
    },


    paymentSubmittedAt: {
      type: Date,
      default: null
    },


    paymentVerifiedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);


module.exports = mongoose.model("Booking", bookingSchema);
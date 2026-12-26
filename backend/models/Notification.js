const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipientType: {
      type: String,
      enum: ["user", "organizer", "admin"],
      default: "user"
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: function () {
        return this.recipientType !== "admin";
      }
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    message: {
      type: String,
      required: true,
      trim: true
    },

    type: {
      type: String,
      enum: [
        "booking",
        "payment",
        "event",
        "review",
        "general",
        "organizer"
      ],
      default: "general"
    },

    isRead: {
      type: Boolean,
      default: false
    },

    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking"
    },

    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
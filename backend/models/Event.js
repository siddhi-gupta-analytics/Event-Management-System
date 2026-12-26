const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organizer",
      required: true
    },

    companyName: {
      type: String,
      required: true,
      trim: true
    },

    eventName: {
      type: String,
      required: [true, "Event name is required"],
      trim: true
    },

       eventType: {
      type: String,
      required: [true, "Event type is required"],
      trim: true
    },
    
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
      maxlength: [1500, "Description cannot exceed 1500 characters"]
    },

    images: {
      type: [String],
      required: true,
      validate: {
        validator: function (images) {
          return images.length >= 1 && images.length <= 6;
        },
        message: "Please upload at least 1 and maximum 6 images"
      }
    },

    location: {
      type: String,
      required: [true, "Event location is required"],
      trim: true
    },

    area: {
      type: String,
      required: [true, "Area is required"],
      trim: true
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

    contactNumber: {
      type: String,
      required: [true, "Contact number is required"],
      trim: true,
      match: [/^\d{10}$/, "Contact number must contain exactly 10 digits"]
    },

    aboutUs: {
      type: String,
      required: [true, "About us is required"],
      trim: true,
      maxlength: [1000, "About us cannot exceed 1000 characters"]
    },

    services: {
      type: [String],
      required: [true, "At least one service is required"],
      validate: {
        validator: function (services) {
          return services.length > 0;
        },
        message: "At least one service is required"
      }
    },

    minBudget: {
      type: Number,
      required: [true, "Minimum budget is required"],
      min: [0, "Minimum budget cannot be negative"]
    },

    maxBudget: {
      type: Number,
      required: [true, "Maximum budget is required"]
    },

    isActive: {
      type: Boolean,
      default: true
    },

    bookingCount: {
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
    }
  },
  {
    timestamps: true
  }
);

eventSchema.pre("validate", function() {
  if (
    this.maxBudget !== undefined &&
    this.minBudget !== undefined &&
    this.maxBudget < this.minBudget
  ) {
    throw new Error(
      "Maximum budget must be greater than or equal to minimum budget"
    );
  }
});
module.exports = mongoose.model("Event", eventSchema);
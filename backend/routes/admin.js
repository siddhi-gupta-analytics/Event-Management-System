const express = require("express");
const Organizer = require("../models/Organizer");
const User = require("../models/User");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { authenticateToken, authorizeRole } = require("../middleware/auth");
const Review = require("../models/Review");
const router = express.Router();
const EventCategory = require("../models/EventCategory");
const Notification = require("../models/Notification");
const sendMail = require("../utils/mailer");

router.use(authenticateToken, authorizeRole("admin"));

// Get all pending organizers
router.get("/organizers/pending", async (req, res) => {
  try {
       const pendingOrganizers = await Organizer.find({
      accountStatus: "pending"
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Pending organizers fetched successfully",
      count: pendingOrganizers.length,
      organizers: pendingOrganizers
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Approve an organizer
router.put("/organizers/approve/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const organizer = await Organizer.findById(id);

    if (!organizer) {
      return res.status(404).json({
        success: false,
        message: "Organizer not found"
      });
    }

        if (organizer.accountStatus === "approved") {
      return res.status(400).json({
        success: false,
        message: "Organizer is already approved"
      });
    }

    organizer.accountStatus = "approved";
    organizer.rejectionReason = "";
    await organizer.save();

    await Notification.create({
      userId: organizer._id,
      recipientType: "organizer",
      title: "Account Approved",
      message: "Your organizer account has been approved. You can now login and add events.",
      type: "organizer"
    });

    await sendMail({
      to: organizer.email,
      subject: "Eventoria - Your organizer account is approved",
      text: `Hello ${organizer.ownerName}, your organizer account for ${organizer.companyName} has been approved. You can now login to Eventoria.`
    });

    return res.status(200).json({
      success: true,
      message: "Organizer approved successfully",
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

// Reject an organizer
router.put("/organizers/reject/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason || rejectionReason.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required"
      });
    }

    const organizer = await Organizer.findById(id);

    if (!organizer) {
      return res.status(404).json({
        success: false,
        message: "Organizer not found"
      });
    }

        if (organizer.accountStatus === "rejected") {
      return res.status(400).json({
        success: false,
        message: "Organizer is already rejected"
      });
    }

    organizer.accountStatus = "rejected";
    organizer.rejectionReason = rejectionReason.trim();
    await organizer.save();

    await Notification.create({
      userId: organizer._id,
      recipientType: "organizer",
      title: "Account Rejected",
      message: `Your organizer account was rejected. Reason: ${organizer.rejectionReason}`,
      type: "organizer"
    });

    await sendMail({
      to: organizer.email,
      subject: "Eventoria - Your organizer account was rejected",
      text: `Hello ${organizer.ownerName}, your organizer account for ${organizer.companyName} was rejected. Reason: ${organizer.rejectionReason}`
    });

    return res.status(200).json({
      success: true,
      message: "Organizer rejected successfully",
      organizer: {
        id: organizer._id,
        companyName: organizer.companyName,
        ownerName: organizer.ownerName,
        email: organizer.email,
        phone: organizer.phone,
        city: organizer.city,
        state: organizer.state,
        accountStatus: organizer.accountStatus,
        rejectionReason: organizer.rejectionReason
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      count: users.length,
      users: users.map((user) => ({
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        city: user.city,
        state: user.state,
        role: user.role,
        accountStatus: user.accountStatus,
        createdAt: user.createdAt
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all organizers
router.get("/organizers", async (req, res) => {
  try {
    const organizers = await Organizer.find({}).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Organizers fetched successfully",
      count: organizers.length,
           organizers: organizers.map((organizer) => ({
        id: organizer._id,
        companyName: organizer.companyName,
        ownerName: organizer.ownerName,
        email: organizer.email,
        phone: organizer.phone,
        city: organizer.city,
        state: organizer.state,
        accountStatus: organizer.accountStatus,
        rejectionReason: organizer.rejectionReason,
        createdAt: organizer.createdAt
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get admin dashboard statistics
router.get("/dashboard-stats", async (req, res) => {
  try {
    const [
      totalUsers,
      totalOrganizers,
      pendingOrganizers,
      approvedOrganizers,
      rejectedOrganizers,
      totalEvents,
      activeEvents,
      totalBookings,
      pendingBookings,
      acceptedBookings
    ] = await Promise.all([
      User.countDocuments(),
      Organizer.countDocuments(),
      Organizer.countDocuments({ accountStatus: "pending" }),
      Organizer.countDocuments({ accountStatus: "approved" }),
      Organizer.countDocuments({ accountStatus: "rejected" }),
      Event.countDocuments(),
      Event.countDocuments({ isActive: true }),
      Booking.countDocuments(),
      Booking.countDocuments({ bookingStatus: "pending" }),
      Booking.countDocuments({ bookingStatus: "accepted" })
    ]);

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      statistics: {
        users: {
          total: totalUsers
        },
        organizers: {
          total: totalOrganizers,
          pending: pendingOrganizers,
          approved: approvedOrganizers,
          rejected: rejectedOrganizers
        },
        events: {
          total: totalEvents,
          active: activeEvents
        },
        bookings: {
          total: totalBookings,
          pending: pendingBookings,
          accepted: acceptedBookings
        }
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all bookings (platform-wide)
router.get("/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate("userId", "name email phone")
      .populate("organizerId", "companyName email phone")
      .populate("eventId", "eventName eventType city state")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Bookings fetched successfully",
      count: bookings.length,
      bookings: bookings.map((booking) => ({
        id: booking._id,
        user: booking.userId
          ? {
              id: booking.userId._id,
              name: booking.userId.name,
              email: booking.userId.email,
              phone: booking.userId.phone
            }
          : null,
        organizer: booking.organizerId
          ? {
              id: booking.organizerId._id,
              companyName: booking.organizerId.companyName,
              email: booking.organizerId.email,
              phone: booking.organizerId.phone
            }
          : null,
        event: booking.eventId
          ? {
              id: booking.eventId._id,
              eventName: booking.eventId.eventName,
              eventType: booking.eventId.eventType,
              city: booking.eventId.city,
              state: booking.eventId.state
            }
          : null,
        eventDate: booking.eventDate,
        eventTime: booking.eventTime,
        totalPeople: booking.totalPeople,
        budget: booking.budget,
        finalAmount: booking.finalAmount,
        bookingStatus: booking.bookingStatus,
        paymentMethod: booking.paymentMethod,
        paymentStatus: booking.paymentStatus,
        createdAt: booking.createdAt
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all reviews (platform-wide)
router.get("/reviews", async (req, res) => {
  try {
    const reviews = await Review.find({})
      .populate("userId", "name email")
      .populate("organizerId", "companyName")
      .populate("eventId", "eventName eventType")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Reviews fetched successfully",
      count: reviews.length,
      reviews: reviews.map((review) => ({
        id: review._id,
        user: review.userId
          ? {
              id: review.userId._id,
              name: review.userId.name,
              email: review.userId.email
            }
          : null,
        organizer: review.organizerId
          ? {
              id: review.organizerId._id,
              companyName: review.organizerId.companyName
            }
          : null,
        event: review.eventId
          ? {
              id: review.eventId._id,
              eventName: review.eventId.eventName,
              eventType: review.eventId.eventType
            }
          : null,
        rating: review.rating,
        review: review.review,
        createdAt: review.createdAt
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});
// Get all event types
router.get("/event-types", async (req, res) => {
  try {
    const eventTypes = await EventCategory.find({}).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      message: "Event types fetched successfully",
      eventTypes: eventTypes.map((type) => ({
        id: type._id,
        name: type.name,
        isActive: type.isActive
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Add a new event type
router.post("/event-types", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Event type name is required"
      });
    }

    const existing = await EventCategory.findOne({
      name: name.trim()
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "This event type already exists"
      });
    }

    const eventType = await EventCategory.create({ name: name.trim() });

    return res.status(201).json({
      success: true,
      message: "Event type added successfully",
      eventType: {
        id: eventType._id,
        name: eventType.name,
        isActive: eventType.isActive
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete an event type
router.delete("/event-types/:id", async (req, res) => {
  try {
    const eventType = await EventCategory.findByIdAndDelete(req.params.id);

    if (!eventType) {
      return res.status(404).json({
        success: false,
        message: "Event type not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event type deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


module.exports = router;
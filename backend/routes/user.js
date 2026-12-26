const express = require("express");
const bcrypt = require("bcryptjs");
const Event = require("../models/Event");
const Organizer = require("../models/Organizer");
const Booking = require("../models/Booking");
const User = require("../models/User");
const { authenticateToken, authorizeRole } = require("../middleware/auth");


const router = express.Router();


// Get all active events with filters
router.get("/events", async (req, res) => {
  try {
    const { city, state, eventType, search, page = 1, limit = 10 } = req.query;


    const query = { isActive: true };


    if (city && city.trim() !== "") {
      query.city = new RegExp(city.trim(), "i");
    }


    if (state && state.trim() !== "") {
      query.state = new RegExp(state.trim(), "i");
    }


    if (eventType && eventType.trim() !== "") {
      query.eventType = new RegExp(eventType.trim(), "i");
    }


    if (search && search.trim() !== "") {
      query.$or = [
        { eventName: new RegExp(search.trim(), "i") },
        { description: new RegExp(search.trim(), "i") },
        { companyName: new RegExp(search.trim(), "i") }
      ];
    }


    const skip = (parseInt(page) - 1) * parseInt(limit);


    const events = await Event.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));


    const total = await Event.countDocuments(query);


    return res.status(200).json({
      success: true,
      message: "Events fetched successfully",
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalEvents: total,
        eventsPerPage: parseInt(limit)
      },
      events: events.map((event) => ({
        id: event._id,
        eventName: event.eventName,
        eventType: event.eventType,
        description: event.description,
        images: event.images,
        location: event.location,
        area: event.area,
        city: event.city,
        state: event.state,
        contactNumber: event.contactNumber,
        aboutUs: event.aboutUs,
        services: event.services,
        minBudget: event.minBudget,
        maxBudget: event.maxBudget,
        bookingCount: event.bookingCount,
        createdAt: event.createdAt
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// Get single event by ID
router.get("/events/:id", async (req, res) => {
  try {
    const { id } = req.params;


    const event = await Event.findById(id);


    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }


    if (!event.isActive) {
      return res.status(404).json({
        success: false,
        message: "Event is not active"
      });
    }


    const organizer = await Organizer.findById(event.organizerId);


    return res.status(200).json({
      success: true,
      message: "Event details fetched successfully",
      event: {
        id: event._id,
        eventName: event.eventName,
        eventType: event.eventType,
        description: event.description,
        images: event.images,
        location: event.location,
        area: event.area,
        city: event.city,
        state: event.state,
        contactNumber: event.contactNumber,
        aboutUs: event.aboutUs,
        services: event.services,
        minBudget: event.minBudget,
        maxBudget: event.maxBudget,
        bookingCount: event.bookingCount,
        isActive: event.isActive,
        createdAt: event.createdAt,
        organizer: organizer
          ? {
              id: organizer._id,
              companyName: organizer.companyName,
              ownerName: organizer.ownerName,
              email: organizer.email,
              phone: organizer.phone,
              city: organizer.city,
              state: organizer.state
            }
          : null
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// Create a booking
router.post(
  "/bookings",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const {
        eventId,
        name,
        email,
        phone,
        eventDate,
        eventTime,
        eventType,
        totalPeople,
        budget,
        area,
        description
      } = req.body;


      if (
        !eventId ||
        !name ||
        !email ||
        !phone ||
        !eventDate ||
        !eventTime ||
        !eventType ||
        !totalPeople ||
        budget === undefined
      ) {
        return res.status(400).json({
          success: false,
          message: "All required fields must be provided"
        });
      }


      const event = await Event.findById(eventId);


      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found"
        });
      }


      if (!event.isActive) {
        return res.status(400).json({
          success: false,
          message: "This event is no longer accepting bookings"
        });
      }


      const organizer = await Organizer.findById(event.organizerId);


      if (!organizer) {
        return res.status(404).json({
          success: false,
          message: "Organizer not found"
        });
      }


      const booking = await Booking.create({
        userId,
        organizerId: organizer._id,
        eventId,
        userName: name,
        userEmail: email,
        userPhone: phone,
        eventDate,
        eventTime,
        eventType,
        totalPeople,
        budget,
        area: area || "",
        description: description || ""
      });


            event.bookingCount += 1;
      await event.save();


      organizer.totalBookings += 1;
      await organizer.save();

      const Notification = require("../models/Notification");
      await Notification.create({
        userId: organizer._id,
        title: "New Booking Request",
        message: `${name} has requested a booking for ${event.eventName}`,
        type: "booking",
        bookingId: booking._id
      });


      return res.status(201).json({
        success: true,
        message: "Booking created successfully. The organizer will contact you soon.",
        booking: {
          id: booking._id,
          eventId: booking.eventId,
          eventName: event.eventName,
          companyName: organizer.companyName,
          userName: booking.userName,
          userEmail: booking.userEmail,
          userPhone: booking.userPhone,
          eventDate: booking.eventDate,
          eventTime: booking.eventTime,
          eventType: booking.eventType,
          totalPeople: booking.totalPeople,
          budget: booking.budget,
          bookingStatus: booking.bookingStatus,
          createdAt: booking.createdAt
        }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);


// Get my bookings (for user)
router.get(
  "/bookings",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;


      const bookings = await Booking.find({ userId })
        .populate("eventId", "eventName eventType location city state")
        .populate("organizerId", "companyName phone email")
        .sort({ createdAt: -1 });


      return res.status(200).json({
        success: true,
        message: "Bookings fetched successfully",
        count: bookings.length,
        bookings: bookings.map((booking) => ({
          id: booking._id,
          eventId: booking.eventId
            ? {
                id: booking.eventId._id,
                eventName: booking.eventId.eventName,
                eventType: booking.eventId.eventType,
                location: booking.eventId.location,
                city: booking.eventId.city,
                state: booking.eventId.state
              }
            : null,
          organizerId: booking.organizerId
            ? {
                id: booking.organizerId._id,
                companyName: booking.organizerId.companyName,
                phone: booking.organizerId.phone,
                email: booking.organizerId.email
              }
            : null,
          userName: booking.userName,
          userEmail: booking.userEmail,
          userPhone: booking.userPhone,
          eventDate: booking.eventDate,
          eventTime: booking.eventTime,
          eventType: booking.eventType,
          totalPeople: booking.totalPeople,
          budget: booking.budget,
          finalAmount: booking.finalAmount,
          description: booking.description,
          bookingStatus: booking.bookingStatus,
          organizerReply: booking.organizerReply,
          paymentMethod: booking.paymentMethod,
          paymentStatus: booking.paymentStatus,
          paymentReference: booking.paymentReference,
          createdAt: booking.createdAt
        }))
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);


// Get logged-in user profile
router.get(
  "/profile",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const user = await User.findById(req.user.id).select("-password");


      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }


      return res.status(200).json({
        success: true,
        message: "Profile fetched successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          city: user.city,
          state: user.state,
          role: user.role,
          accountStatus: user.accountStatus,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);


// Update logged-in user profile
router.put(
  "/profile",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const { name, phone, city, state } = req.body;


      if (!name || !phone || !city || !state) {
        return res.status(400).json({
          success: false,
          message: "Name, phone, city, and state are required"
        });
      }


      if (!/^\d{10}$/.test(phone)) {
        return res.status(400).json({
          success: false,
          message: "Phone number must contain exactly 10 digits"
        });
      }


      const user = await User.findById(req.user.id);


      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }


      user.name = name.trim();
      user.phone = phone.trim();
      user.city = city.trim();
      user.state = state.trim();


      await user.save();


      return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          city: user.city,
          state: user.state,
          role: user.role,
          accountStatus: user.accountStatus
        }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);


// Change logged-in user password
router.put(
  "/change-password",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const { currentPassword, newPassword, confirmPassword } = req.body;


      if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "Current password, new password, and confirm password are required"
        });
      }


      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: "New password must be at least 6 characters long"
        });
      }


      if (newPassword !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "New password and confirm password do not match"
        });
      }


      const user = await User.findById(req.user.id);


      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }


      const passwordMatched = await bcrypt.compare(
        currentPassword,
        user.password
      );


      if (!passwordMatched) {
        return res.status(401).json({
          success: false,
          message: "Current password is incorrect"
        });
      }


      user.password = await bcrypt.hash(newPassword, 10);
      await user.save();


      return res.status(200).json({
        success: true,
        message: "Password changed successfully"
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);


// Save event to favorites
router.put(
  "/save-event/:eventId",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { eventId } = req.params;


      const user = await User.findById(userId);


      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }


      // Check if event already saved
      const isSaved = user.savedEvents.includes(eventId);


      if (isSaved) {
        // Remove from saved
        user.savedEvents = user.savedEvents.filter(
          id => id.toString() !== eventId
        );
        await user.save();


        return res.status(200).json({
          success: true,
          message: "Event removed from favorites",
          saved: false
        });
      } else {
        // Add to saved
        user.savedEvents.push(eventId);
        await user.save();


        return res.status(200).json({
          success: true,
          message: "Event saved to favorites",
          saved: true
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);


// Get saved events
router.get(
  "/saved-events",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;


      const user = await User.findById(userId).populate('savedEvents');


      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }


      return res.status(200).json({
        success: true,
        message: "Saved events fetched successfully",
        count: user.savedEvents.length,
        events: user.savedEvents.map(event => ({
          id: event._id,
          eventName: event.eventName,
          eventType: event.eventType,
          description: event.description,
          images: event.images,
          location: event.location,
          area: event.area,
          city: event.city,
          state: event.state,
          minBudget: event.minBudget,
          maxBudget: event.maxBudget,
          createdAt: event.createdAt
        }))
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);


// Submit payment details for a booking
router.put(
  "/bookings/:bookingId/payment",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { bookingId } = req.params;
      const { paymentMethod, paymentReference } = req.body;


      if (!paymentMethod) {
        return res.status(400).json({
          success: false,
          message: "Please select a payment method"
        });
      }


      if (!["cash", "upi"].includes(paymentMethod)) {
        return res.status(400).json({
          success: false,
          message: "Payment method must be cash or upi"
        });
      }


      if (
        paymentMethod === "upi" &&
        (!paymentReference || paymentReference.trim() === "")
      ) {
        return res.status(400).json({
          success: false,
          message: "UPI transaction/reference number is required"
        });
      }


      const booking = await Booking.findById(bookingId)
        .populate("eventId", "eventName eventType")
        .populate("organizerId", "companyName ownerName email phone");


      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found"
        });
      }


      if (booking.userId.toString() !== userId) {
        return res.status(403).json({
          success: false,
          message: "You can only submit payment details for your own booking"
        });
      }


      if (booking.bookingStatus === "rejected") {
        return res.status(400).json({
          success: false,
          message: "Payment cannot be submitted because this booking was rejected"
        });
      }


      if (booking.bookingStatus === "cancelled") {
        return res.status(400).json({
          success: false,
          message: "Payment cannot be submitted because this booking was cancelled"
        });
      }


      if (booking.paymentStatus === "paid") {
        return res.status(400).json({
          success: false,
          message: "This booking payment has already been verified as paid"
        });
      }


    booking.paymentMethod = paymentMethod;
booking.paymentReference =
  paymentMethod === "upi" ? paymentReference.trim() : "";
booking.paymentStatus = "submitted";
booking.paymentSubmittedAt = new Date();

await booking.save();

// Organizer ko notification bhejo
const Notification = require("../models/Notification");
await Notification.create({
  userId: booking.organizerId,
  title: "New Payment Submitted",
  message: `A new payment has been submitted for ${booking.eventType}`,
  type: "payment",
  bookingId: booking._id
});


      return res.status(200).json({
        success: true,
        message:
          "Payment details submitted successfully. Waiting for organizer verification.",
        payment: {
          bookingId: booking._id,
          userName: booking.userName,
          eventName: booking.eventId?.eventName || "",
          organizerName: booking.organizerId?.companyName || "",
          amount: booking.finalAmount || booking.budget,
          paymentMethod: booking.paymentMethod,
          paymentReference: booking.paymentReference,
          paymentStatus: booking.paymentStatus,
          paymentSubmittedAt: booking.paymentSubmittedAt
        }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message || "Unable to submit payment details"
      });
    }
  }
);

// Request cancellation of a booking (needs organizer approval)
router.put(
  "/bookings/:id/cancel",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const { cancellationReason } = req.body;

      const booking = await Booking.findOne({ _id: id, userId });

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found"
        });
      }

      if (
        booking.bookingStatus !== "pending" &&
        booking.bookingStatus !== "accepted"
      ) {
        return res.status(400).json({
          success: false,
          message:
            booking.bookingStatus === "cancellation_requested"
              ? "A cancellation request is already pending with the organizer"
              : "This booking cannot be cancelled"
        });
      }

      if (booking.paymentStatus === "paid") {
        return res.status(400).json({
          success: false,
          message: "Paid bookings cannot be cancelled from here. Please contact the organizer."
        });
      }

      // Don't cancel immediately — remember current status and mark as
      // a pending cancellation request for the organizer to approve.
      booking.statusBeforeCancellation = booking.bookingStatus;
      booking.bookingStatus = "cancellation_requested";
      booking.cancellationReason = cancellationReason
        ? cancellationReason.trim()
        : "";
      await booking.save();

      const Notification = require("../models/Notification");
      await Notification.create({
        userId: booking.organizerId,
        recipientType: "organizer",
        title: "Cancellation Request",
        message: `The user has requested to cancel their booking for ${booking.eventType}. Please review and approve or decline.`,
        type: "booking",
        bookingId: booking._id
      });

      return res.status(200).json({
        success: true,
        message: "Cancellation request sent to the organizer for approval",
        booking: {
          id: booking._id,
          bookingStatus: booking.bookingStatus
        }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);
module.exports = router;
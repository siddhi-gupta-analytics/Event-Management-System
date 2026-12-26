  const express = require("express");
  const bcrypt = require("bcryptjs");
  const Event = require("../models/Event");
  const Organizer = require("../models/Organizer");
  const { authenticateToken, authorizeRole } = require("../middleware/auth");
  const Booking = require("../models/Booking");
const upload = require("../middleware/upload");
const EventCategory = require("../models/EventCategory");
  const router = express.Router();


  // Create a new event
  router.post("/events", authenticateToken, authorizeRole("organizer"), async (req, res) => {
    try {
      console.log("REQ BODY:", req.body);
      console.log("REQ USER:", req.user);
      
      const organizerId = req.user.id;


      const organizer = await Organizer.findById(organizerId);


      if (!organizer) {
        return res.status(404).json({
          success: false,
          message: "Organizer not found"
        });
      }


      if (organizer.accountStatus !== "approved") {
        return res.status(403).json({
          success: false,
          message: "Only approved organizers can create events"
        });
      }


      const {
        eventName,
        eventType,
        description,
        images,
        location,
        area,
        city,
        state,
        contactNumber,
        aboutUs,
        services,
        minBudget,
        maxBudget
      } = req.body;


      if (
        !eventName ||
        !eventType ||
        !description ||
        !images ||
        !location ||
        !area ||
        !city ||
        !state ||
        !contactNumber ||
        !aboutUs ||
        !services ||
        minBudget === undefined ||
        maxBudget === undefined
      ) {
        return res.status(400).json({
          success: false,
          message: "All fields are required"
        });
      }


      if (!Array.isArray(images) || images.length < 1 || images.length > 6) {
        return res.status(400).json({
          success: false,
          message: "Please provide at least 1 and maximum 6 images"
        });
      }


      if (!Array.isArray(services) || services.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one service is required"
        });
      }


      if (maxBudget < minBudget) {
        return res.status(400).json({
          success: false,
          message: "Maximum budget must be greater than or equal to minimum budget"
        });
      }


      const event = await Event.create({
        organizerId,
        companyName: organizer.companyName,
        eventName,
        eventType,
        description,
        images,
        location,
        area,
        city,
        state,
        contactNumber,
        aboutUs,
        services,
        minBudget,
        maxBudget
      });


      organizer.totalEvents += 1;
      await organizer.save();


      return res.status(201).json({
        success: true,
        message: "Event created successfully",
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
          isActive: event.isActive,
          bookingCount: event.bookingCount,
          createdAt: event.createdAt
        }
      });
    } catch (error) {
      console.log("CREATE EVENT ERROR:", error);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });


  // Get all events by logged-in organizer
  router.get("/events", authenticateToken, authorizeRole("organizer"), async (req, res) => {
    try {
      const organizerId = req.user.id;


      const events = await Event.find({ organizerId }).sort({ createdAt: -1 });


      return res.status(200).json({
        success: true,
        message: "Events fetched successfully",
        count: events.length,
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
          isActive: event.isActive,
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
  router.get("/events/:id", authenticateToken, authorizeRole("organizer"), async (req, res) => {
    try {
      const organizerId = req.user.id;
      const { id } = req.params;


      const event = await Event.findOne({ _id: id, organizerId });


      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found"
        });
      }


      return res.status(200).json({
        success: true,
        message: "Event fetched successfully",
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
          isActive: event.isActive,
          bookingCount: event.bookingCount,
          createdAt: event.createdAt
        }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });


  // Update an event
  router.put("/events/:id", authenticateToken, authorizeRole("organizer"), async (req, res) => {
    try {
      const organizerId = req.user.id;
      const { id } = req.params;

      const event = await Event.findOne({ _id: id, organizerId });

      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found"
        });
      }

      const {
        eventName, eventType, description, images, location, area, city,
        state, contactNumber, aboutUs, services, minBudget, maxBudget, isActive
      } = req.body;

      if (
        !eventName || !eventType || !description || !images || !location ||
        !area || !city || !state || !contactNumber || !aboutUs || !services ||
        minBudget === undefined || maxBudget === undefined
      ) {
        return res.status(400).json({
          success: false,
          message: "All fields are required"
        });
      }

      if (!Array.isArray(images) || images.length < 1 || images.length > 6) {
        return res.status(400).json({
          success: false,
          message: "Please provide at least 1 and maximum 6 images"
        });
      }

      if (!Array.isArray(services) || services.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one service is required"
        });
      }

      if (Number(maxBudget) < Number(minBudget)) {
        return res.status(400).json({
          success: false,
          message: "Maximum budget must be greater than or equal to minimum budget"
        });
      }

      event.eventName = eventName;
      event.eventType = eventType;
      event.description = description;
      event.images = images;
      event.location = location;
      event.area = area;
      event.city = city;
      event.state = state;
      event.contactNumber = contactNumber;
      event.aboutUs = aboutUs;
      event.services = services;
      event.minBudget = Number(minBudget);
      event.maxBudget = Number(maxBudget);
      if (typeof isActive === "boolean") {
        event.isActive = isActive;
      }

      await event.save();

      return res.status(200).json({
        success: true,
        message: "Event updated successfully",
        event: {
          id: event._id,
          eventName: event.eventName,
          eventType: event.eventType,
          isActive: event.isActive
        }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });

  // Accept a booking
  router.put(
    "/bookings/:id/accept",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizerId = req.user.id;
        const { id } = req.params;
        const { organizerReply } = req.body;

        const booking = await Booking.findOne({
          _id: id,
          organizerId
        });

        if (!booking) {
          return res.status(404).json({
            success: false,
            message: "Booking not found"
          });
        }

        if (booking.bookingStatus !== "pending") {
          return res.status(400).json({
            success: false,
            message: "Only pending bookings can be accepted"
          });
        }

        booking.bookingStatus = "accepted";
        booking.organizerReply = organizerReply
          ? organizerReply.trim()
          : "Your booking request has been accepted.";

        await booking.save();

        // Notification create karo
        const Notification = require("../models/Notification");
        await Notification.create({
          userId: booking.userId,
          title: "Booking Accepted!",
          message: `Your booking for ${booking.eventType} has been accepted by the organizer`,
          type: "booking",
          bookingId: booking._id
        });

        return res.status(200).json({
          success: true,
          message: "Booking accepted successfully",
          booking: {
            id: booking._id,
            bookingStatus: booking.bookingStatus,
            organizerReply: booking.organizerReply,
            updatedAt: booking.updatedAt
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

  // Delete an event
  router.delete("/events/:id", authenticateToken, authorizeRole("organizer"), async (req, res) => {
    try {
      const organizerId = req.user.id;
      const { id } = req.params;


      const event = await Event.findOne({ _id: id, organizerId });


      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found"
        });
      }


      await Event.deleteOne({ _id: id });


      const organizer = await Organizer.findById(organizerId);
      if (organizer) {
        organizer.totalEvents = Math.max(0, organizer.totalEvents - 1);
        await organizer.save();
      }


      return res.status(200).json({
        success: true,
        message: "Event deleted successfully"
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });


  // Get all bookings received by logged-in organizer
  router.get(
    "/bookings",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizerId = req.user.id;


        const bookings = await Booking.find({ organizerId })
          .populate("userId", "name email phone city state")
          .populate("eventId", "eventName eventType location area city state")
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
                  phone: booking.userId.phone,
                  city: booking.userId.city,
                  state: booking.userId.state
                }
              : null,
            event: booking.eventId
              ? {
                  id: booking.eventId._id,
                  eventName: booking.eventId.eventName,
                  eventType: booking.eventId.eventType,
                  location: booking.eventId.location,
                  area: booking.eventId.area,
                  city: booking.eventId.city,
                  state: booking.eventId.state
                }
              : null,
            eventDate: booking.eventDate,
            eventTime: booking.eventTime,
            eventType: booking.eventType,
            totalPeople: booking.totalPeople,
            budget: booking.budget,
            description: booking.description,
            bookingStatus: booking.bookingStatus,
            organizerReply: booking.organizerReply,
            cancellationReason: booking.cancellationReason,
            paymentMethod: booking.paymentMethod,
            paymentStatus: booking.paymentStatus,
            paymentReference: booking.paymentReference,
            finalAmount: booking.finalAmount,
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

/*
  // Accept a booking
  router.put(
    "/bookings/:id/accept",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizerId = req.user.id;
        const { id } = req.params;
        const { organizerReply } = req.body;


        const booking = await Booking.findOne({
          _id: id,
          organizerId
        });


        if (!booking) {
          return res.status(404).json({
            success: false,
            message: "Booking not found"
          });
        }


        if (booking.bookingStatus !== "pending") {
          return res.status(400).json({
            success: false,
            message: "Only pending bookings can be accepted"
          });
        }


        booking.bookingStatus = "accepted";
        booking.organizerReply = organizerReply
          ? organizerReply.trim()
          : "Your booking request has been accepted.";


        await booking.save();


        return res.status(200).json({
          success: true,
          message: "Booking accepted successfully",
          booking: {
            id: booking._id,
            bookingStatus: booking.bookingStatus,
            organizerReply: booking.organizerReply,
            updatedAt: booking.updatedAt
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
*/

  // Reject a booking
  router.put(
    "/bookings/:id/reject",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizerId = req.user.id;
        const { id } = req.params;
        const { organizerReply } = req.body;


        if (!organizerReply || organizerReply.trim() === "") {
          return res.status(400).json({
            success: false,
            message: "Rejection reason is required"
          });
        }


        const booking = await Booking.findOne({
          _id: id,
          organizerId
        });


        if (!booking) {
          return res.status(404).json({
            success: false,
            message: "Booking not found"
          });
        }


        if (booking.bookingStatus !== "pending") {
          return res.status(400).json({
            success: false,
            message: "Only pending bookings can be rejected"
          });
        }


        booking.bookingStatus = "rejected";
        booking.organizerReply = organizerReply.trim();
        await booking.save();

        const Notification = require("../models/Notification");
        await Notification.create({
          userId: booking.userId,
          title: "Booking Update",
          message: `Your booking for ${booking.eventType} was declined by the organizer`,
          type: "booking",
          bookingId: booking._id
        });

        return res.status(200).json({
          success: true,
          message: "Booking rejected successfully",
          booking: {
            id: booking._id,
            bookingStatus: booking.bookingStatus,
            organizerReply: booking.organizerReply,
            updatedAt: booking.updatedAt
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

  // Approve a user's cancellation request -> booking actually gets cancelled
  router.put(
    "/bookings/:id/approve-cancellation",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizerId = req.user.id;
        const { id } = req.params;

        const booking = await Booking.findOne({ _id: id, organizerId });

        if (!booking) {
          return res.status(404).json({
            success: false,
            message: "Booking not found"
          });
        }

        if (booking.bookingStatus !== "cancellation_requested") {
          return res.status(400).json({
            success: false,
            message: "No pending cancellation request for this booking"
          });
        }

        booking.bookingStatus = "cancelled";
        booking.statusBeforeCancellation = null;
        await booking.save();

        const Notification = require("../models/Notification");
        await Notification.create({
          userId: booking.userId,
          recipientType: "user",
          title: "Cancellation Approved",
          message: `Your cancellation request for ${booking.eventType} was approved. The booking is now cancelled.`,
          type: "booking",
          bookingId: booking._id
        });

        return res.status(200).json({
          success: true,
          message: "Cancellation approved, booking cancelled",
          booking: {
            id: booking._id,
            bookingStatus: booking.bookingStatus,
            updatedAt: booking.updatedAt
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

  // Reject a user's cancellation request -> booking goes back to its previous status
  router.put(
    "/bookings/:id/reject-cancellation",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizerId = req.user.id;
        const { id } = req.params;
        const { organizerReply } = req.body;

        const booking = await Booking.findOne({ _id: id, organizerId });

        if (!booking) {
          return res.status(404).json({
            success: false,
            message: "Booking not found"
          });
        }

        if (booking.bookingStatus !== "cancellation_requested") {
          return res.status(400).json({
            success: false,
            message: "No pending cancellation request for this booking"
          });
        }

        booking.bookingStatus = booking.statusBeforeCancellation || "accepted";
        booking.statusBeforeCancellation = null;
        if (organizerReply && organizerReply.trim()) {
          booking.organizerReply = organizerReply.trim();
        }
        await booking.save();

        const Notification = require("../models/Notification");
        await Notification.create({
          userId: booking.userId,
          recipientType: "user",
          title: "Cancellation Declined",
          message: `Your cancellation request for ${booking.eventType} was declined by the organizer. The booking is still active.`,
          type: "booking",
          bookingId: booking._id
        });

        return res.status(200).json({
          success: true,
          message: "Cancellation request declined, booking restored",
          booking: {
            id: booking._id,
            bookingStatus: booking.bookingStatus,
            updatedAt: booking.updatedAt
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


  // Get logged-in organizer profile
  router.get(
    "/profile",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizer = await Organizer.findById(req.user.id).select("-password");


        if (!organizer) {
          return res.status(404).json({
            success: false,
            message: "Organizer not found"
          });
        }


        return res.status(200).json({
          success: true,
          message: "Organizer profile fetched successfully",
          organizer: {
            id: organizer._id,
            companyName: organizer.companyName,
            ownerName: organizer.ownerName,
            email: organizer.email,
            phone: organizer.phone,
            city: organizer.city,
            state: organizer.state,
            verificationStatus: organizer.verificationStatus,
            isProfileCompleted: organizer.isProfileCompleted,
            totalEvents: organizer.totalEvents,
            totalBookings: organizer.totalBookings,
            createdAt: organizer.createdAt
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


  // Update logged-in organizer profile
  router.put(
    "/profile",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const { companyName, ownerName, phone, city, state } = req.body;


        if (!companyName || !ownerName || !phone || !city || !state) {
          return res.status(400).json({
            success: false,
            message: "Company name, owner name, phone, city, and state are required"
          });
        }


        if (!/^\d{10}$/.test(phone)) {
          return res.status(400).json({
            success: false,
            message: "Phone number must contain exactly 10 digits"
          });
        }


        const organizer = await Organizer.findById(req.user.id);


        if (!organizer) {
          return res.status(404).json({
            success: false,
            message: "Organizer not found"
          });
        }


        organizer.companyName = companyName.trim();
        organizer.ownerName = ownerName.trim();
        organizer.phone = phone.trim();
        organizer.city = city.trim();
        organizer.state = state.trim();
        organizer.isProfileCompleted = true;


        await organizer.save();


        return res.status(200).json({
          success: true,
          message: "Organizer profile updated successfully",
          organizer: {
            id: organizer._id,
            companyName: organizer.companyName,
            ownerName: organizer.ownerName,
            email: organizer.email,
            phone: organizer.phone,
            city: organizer.city,
            state: organizer.state,
            verificationStatus: organizer.verificationStatus,
            isProfileCompleted: organizer.isProfileCompleted,
            totalEvents: organizer.totalEvents,
            totalBookings: organizer.totalBookings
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


  // Change logged-in organizer password
  router.put(
    "/change-password",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
          return res.status(400).json({
            success: false,
            message: "Current password and new password are required"
          });
        }

        if (newPassword.length < 6) {
          return res.status(400).json({
            success: false,
            message: "New password must be at least 6 characters long"
          });
        }

        const organizer = await Organizer.findById(req.user.id);

        if (!organizer) {
          return res.status(404).json({
            success: false,
            message: "Organizer not found"
          });
        }

        const passwordMatched = await bcrypt.compare(
          currentPassword,
          organizer.password
        );

        if (!passwordMatched) {
          return res.status(401).json({
            success: false,
            message: "Current password is incorrect"
          });
        }

        organizer.password = await bcrypt.hash(newPassword, 10);
        await organizer.save();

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


  // Verify payment for a booking
  router.put(
    "/bookings/:bookingId/verify-payment",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizerId = req.user.id;
        const { bookingId } = req.params;
        const { paymentStatus } = req.body;

        if (!["paid", "rejected"].includes(paymentStatus)) {
          return res.status(400).json({
            success: false,
            message: "Payment status must be paid or rejected"
          });
        }

        const booking = await Booking.findById(bookingId)
          .populate("eventId", "eventName")
          .populate("userId", "name email");

        if (!booking) {
          return res.status(404).json({
            success: false,
            message: "Booking not found"
          });
        }

        if (booking.organizerId.toString() !== organizerId) {
          return res.status(403).json({
            success: false,
            message: "You can only verify payments for your own bookings"
          });
        }

        if (booking.paymentStatus === "paid") {
          return res.status(400).json({
            success: false,
            message: "This booking payment has already been verified as paid"
          });
        }

        booking.paymentStatus = paymentStatus;
        booking.paymentVerifiedAt = new Date();

        await booking.save();

        // Notification create karo
        const Notification = require("../models/Notification");
        await Notification.create({
          userId: booking.userId._id,
          title: "Payment Verified",
          message: `Your payment for ${booking.eventId?.eventName} has been ${paymentStatus} by the organizer`,
          type: "payment",
          bookingId: booking._id
        });

        return res.status(200).json({
          success: true,
          message: `Payment ${paymentStatus} successfully`,
          booking: {
            id: booking._id,
            paymentStatus: booking.paymentStatus,
            paymentVerifiedAt: booking.paymentVerifiedAt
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

  // Get notifications
  router.get(
    "/notifications",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizerId = req.user.id;
        const Notification = require("../models/Notification");
        
        const notifications = await Notification.find({ userId: organizerId })
          .sort({ createdAt: -1 })
          .limit(50);
        
        const unreadCount = await Notification.countDocuments({
          userId: organizerId,
          isRead: false
        });
        
        return res.status(200).json({
          success: true,
          message: "Notifications fetched successfully",
          notifications: notifications.map(n => ({
            id: n._id,
            title: n.title,
            message: n.message,
            type: n.type,
            isRead: n.isRead,
            createdAt: n.createdAt
          })),
          unreadCount
        });
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: error.message
        });
      }
    }
  );


  // Upload an event image
router.post(
  "/events/upload-image",
  authenticateToken,
  authorizeRole("organizer"),
  upload.single("image"),
  (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No image file uploaded"
        });
      }

      const host = req.get("host").replace("10.0.2.2", "localhost");
      const imageUrl = `${req.protocol}://${host}/uploads/${req.file.filename}`;

      return res.status(200).json({
        success: true,
        message: "Image uploaded successfully",
        imageUrl
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);
  // Mark notification as read
  router.put(
    "/notifications/:notifId/read",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const { notifId } = req.params;
        const Notification = require("../models/Notification");
        
        await Notification.findByIdAndUpdate(notifId, { isRead: true });
        
        return res.status(200).json({
          success: true,
          message: "Notification marked as read"
        });
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: error.message
        });
      }
    }
  );

  // Get reviews received by the logged-in organizer
  router.get(
    "/reviews",
    authenticateToken,
    authorizeRole("organizer"),
    async (req, res) => {
      try {
        const organizerId = req.user.id;
        const Review = require("../models/Review");

        const reviews = await Review.find({ organizerId })
          .populate("userId", "name")
          .populate("eventId", "eventName")
          .sort({ createdAt: -1 });

        const organizer = await Organizer.findById(organizerId);

        return res.status(200).json({
          success: true,
          message: "Reviews fetched successfully",
          organizerRating: organizer
            ? {
                average: organizer.averageRating,
                total: organizer.totalReviews
              }
            : null,
          reviews: reviews.map((r) => ({
            id: r._id,
            userName: r.userId?.name || "Anonymous",
            rating: r.rating,
            review: r.review,
            eventName: r.eventId?.eventName || "",
            createdAt: r.createdAt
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

  // Get all event types (public — no auth needed)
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
  module.exports = router;
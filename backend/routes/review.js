const express = require("express");
const Review = require("../models/Review");
const Organizer = require("../models/Organizer");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { authenticateToken, authorizeRole } = require("../middleware/auth");

const router = express.Router();

// Create a review
router.post(
  "/",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { organizerId, eventId, bookingId, rating, review } = req.body;

      if (!organizerId || !eventId || !bookingId || !rating) {
        return res.status(400).json({
          success: false,
          message: "Organizer ID, event ID, booking ID, and rating are required"
        });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: "Rating must be between 1 and 5"
        });
      }

      // Check if booking exists and belongs to user
      const booking = await Booking.findById(bookingId);

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found"
        });
      }

      if (booking.userId.toString() !== userId) {
        return res.status(403).json({
          success: false,
          message: "You can only review your own bookings"
        });
      }

      // Check if already reviewed
      const existingReview = await Review.findOne({ bookingId, userId });

      if (existingReview) {
        return res.status(400).json({
          success: false,
          message: "You have already reviewed this booking"
        });
      }

      // Create review
      const newReview = await Review.create({
        userId,
        organizerId,
        eventId,
        bookingId,
        rating,
        review: review || ""
      });

      // Fetch event for notification
      const event = await Event.findById(eventId);

      // Create notification for organizer
      const Notification = require("../models/Notification");

      await Notification.create({
        userId: organizerId,
        title: "🎉 New Review Received!",
        message: `You received a new review for "${event?.eventName || "your event"}"`,
        type: "review",
        bookingId: bookingId,
        eventId: eventId
      });

      // Update organizer rating
      const organizer = await Organizer.findById(organizerId);

      if (organizer) {
        const totalReviews = organizer.totalReviews + 1;
        const totalRating = (organizer.averageRating * organizer.totalReviews) + rating;
        organizer.averageRating = totalRating / totalReviews;
        organizer.totalReviews = totalReviews;
        await organizer.save();
      }

      // Update event rating
      if (event) {
        const totalReviews = event.totalReviews + 1;
        const totalRating = (event.averageRating * event.totalReviews) + rating;
        event.averageRating = totalRating / totalReviews;
        event.totalReviews = totalReviews;
        await event.save();
      }

      return res.status(201).json({
        success: true,
        message: "Review submitted successfully",
        review: {
          id: newReview._id,
          rating: newReview.rating,
          review: newReview.review,
          createdAt: newReview.createdAt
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

// Get organizer reviews
router.get("/organizer/:organizerId", async (req, res) => {
  try {
    const { organizerId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await Review.find({ organizerId })
      .populate('userId', 'name')
      .populate('eventId', 'eventName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({ organizerId });

    const organizer = await Organizer.findById(organizerId);

    return res.status(200).json({
      success: true,
      message: "Reviews fetched successfully",
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalReviews: total
      },
      organizerRating: organizer
        ? {
            average: organizer.averageRating,
            total: organizer.totalReviews
          }
        : null,
      reviews: reviews.map(r => ({
        id: r._id,
        userName: r.userId?.name || 'Anonymous',
        rating: r.rating,
        review: r.review,
        eventName: r.eventId?.eventName || '',
        createdAt: r.createdAt
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get event reviews
router.get("/event/:eventId", async (req, res) => {
  try {
    const { eventId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await Review.find({ eventId })
      .populate('userId', 'name')
      .populate('organizerId', 'companyName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({ eventId });

    const event = await Event.findById(eventId);

    return res.status(200).json({
      success: true,
      message: "Event reviews fetched successfully",
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalReviews: total
      },
      eventRating: event
        ? {
            average: event.averageRating,
            total: event.totalReviews
          }
        : null,
      reviews: reviews.map(r => ({
        id: r._id,
        userName: r.userId?.name || 'Anonymous',
        rating: r.rating,
        review: r.review,
        organizerName: r.organizerId?.companyName || '',
        createdAt: r.createdAt
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Check if user has reviewed a booking
router.get(
  "/check/:bookingId",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { bookingId } = req.params;

      const review = await Review.findOne({ bookingId, userId });

      return res.status(200).json({
        success: true,
        message: "Review status fetched successfully",
        hasReviewed: !!review,
        review: review
          ? {
              id: review._id,
              rating: review.rating,
              review: review.review
            }
          : null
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
const express = require("express");
const Notification = require("../models/Notification");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// Get notifications (user, organizer, or admin)
router.get("/", authenticateToken, async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? { recipientType: "admin" }
        : { userId: req.user.id };

    const notifications = await Notification.find(filter).sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      message: "Notifications fetched successfully",
      count: notifications.length,
      notifications: notifications.map((notification) => ({
        id: notification._id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        isRead: notification.isRead,
        bookingId: notification.bookingId,
        createdAt: notification.createdAt
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Mark one notification as read
router.put("/:id/read", authenticateToken, async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? { _id: req.params.id, recipientType: "admin" }
        : { _id: req.params.id, userId: req.user.id };

    const notification = await Notification.findOneAndUpdate(
      filter,
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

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
});

// Mark all notifications as read
router.put("/read-all", authenticateToken, async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? { recipientType: "admin", isRead: false }
        : { userId: req.user.id, isRead: false };

    await Notification.updateMany(filter, { isRead: true });

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
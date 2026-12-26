const express = require("express");
const Cart = require("../models/Cart");
const Event = require("../models/Event");
const { authenticateToken, authorizeRole } = require("../middleware/auth");


const router = express.Router();


// Get user cart
router.get(
  "/",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;


      let cart = await Cart.findOne({ userId }).populate('items.eventId');


      if (!cart) {
        cart = await Cart.create({ userId, items: [] });
      }


      return res.status(200).json({
        success: true,
        message: "Cart fetched successfully",
        cart: {
          id: cart._id,
          items: cart.items.map(item => ({
            id: item.eventId._id,
            eventName: item.eventId.eventName,
            eventType: item.eventId.eventType,
            location: item.eventId.location,
            city: item.eventId.city,
            state: item.eventId.state,
            minBudget: item.eventId.minBudget,
            maxBudget: item.eventId.maxBudget,
            images: item.eventId.images,
            addedAt: item.addedAt
          }))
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


// Add item to cart
router.post(
  "/add",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { eventId } = req.body;


      if (!eventId) {
        return res.status(400).json({
          success: false,
          message: "Event ID is required"
        });
      }


      // Check if event exists
      const event = await Event.findById(eventId);


      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found"
        });
      }


      let cart = await Cart.findOne({ userId });


      if (!cart) {
        cart = await Cart.create({ userId, items: [] });
      }


      // Check if already in cart
      const exists = cart.items.find(
        item => item.eventId.toString() === eventId
      );


      if (exists) {
        return res.status(400).json({
          success: false,
          message: "Event already in cart"
        });
      }


      cart.items.push({ eventId });
      await cart.save();


      return res.status(200).json({
        success: true,
        message: "Event added to cart",
        cart: {
          id: cart._id,
          itemCount: cart.items.length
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


// Remove item from cart
router.delete(
  "/remove/:eventId",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { eventId } = req.params;


      const cart = await Cart.findOne({ userId });


      if (!cart) {
        return res.status(404).json({
          success: false,
          message: "Cart not found"
        });
      }


      cart.items = cart.items.filter(
        item => item.eventId.toString() !== eventId
      );


      await cart.save();


      return res.status(200).json({
        success: true,
        message: "Event removed from cart",
        cart: {
          id: cart._id,
          itemCount: cart.items.length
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


// Clear cart
router.delete(
  "/clear",
  authenticateToken,
  authorizeRole("user"),
  async (req, res) => {
    try {
      const userId = req.user.id;


      const cart = await Cart.findOne({ userId });


      if (!cart) {
        return res.status(404).json({
          success: false,
          message: "Cart not found"
        });
      }


      cart.items = [];
      await cart.save();


      return res.status(200).json({
        success: true,
        message: "Cart cleared",
        cart: {
          id: cart._id,
          itemCount: 0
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
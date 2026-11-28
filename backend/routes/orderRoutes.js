const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createOrder,
  getMyOrders,
  cancelMyOrder,
} = require("../controllers/orderController");

// Place a new order
router.post("/", protect, createOrder);

// Get logged-in user's orders
router.get("/my-orders", protect, getMyOrders);

// Cancel logged-in user's order
router.patch("/:id/cancel", protect, cancelMyOrder);

module.exports = router;

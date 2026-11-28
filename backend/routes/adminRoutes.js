const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  getAnalytics,
} = require("../controllers/adminController");

// All routes below require admin authentication
router.use(protect, admin);

// Dashboard statistics
router.get("/dashboard", getDashboardStats);
// Get all customers with search and pagination
router.get("/customers", getAllCustomers);
// Get all orders with search and filters
router.get("/orders", getAllOrders);
// Get admin analytics
router.get("/analytics", getAnalytics);
// Update order status
router.patch("/orders/:id/status", updateOrderStatus);

module.exports = router;

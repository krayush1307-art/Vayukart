const express = require("express");
const router = express.Router();

const {
  getProducts,
  getProductById,
  getAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

// Admin routes - Protected
// Specific routes must come before /:id
router.get("/admin/all", protect, admin, getAllProductsAdmin);
router.post("/admin", protect, admin, createProduct);
router.patch("/admin/:id", protect, admin, updateProduct);
router.delete("/admin/:id", protect, admin, deleteProduct);

// Public routes - Customers
router.get("/", getProducts);
router.get("/:id", getProductById);

module.exports = router;

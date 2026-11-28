const mongoose = require("mongoose");

const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const products = require("../data/products");
// GET ADMIN DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalCustomers,
      totalOrders,
      salesSummary,
      orderStatusSummary,
      recentOrders,
    ] = await Promise.all([
      // Total registered customers (excluding admins)
      User.countDocuments({ role: "user" }),

      // All orders, including cancelled orders
      Order.countDocuments(),

      // Financial statistics
      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: "cancelled" },
          },
        },
        {
          $group: {
            _id: null,

            salesValue: {
              $sum: "$totalAmount",
            },

            collectedPayments: {
              $sum: {
                $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalAmount", 0],
              },
            },

            pendingCODAmount: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$paymentMethod", "cod"] },
                      { $eq: ["$paymentStatus", "pending"] },
                    ],
                  },
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },
      ]),

      // Count orders by their current status
      Order.aggregate([
        {
          $group: {
            _id: "$orderStatus",
            count: { $sum: 1 },
          },
        },
      ]),

      // Latest six orders with customer information
      Order.find()
        .populate("user", "fullName email")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const financialData = salesSummary[0] || {
      salesValue: 0,
      collectedPayments: 0,
      pendingCODAmount: 0,
    };

    const orderStatuses = {
      pending: 0,
      confirmed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };

    orderStatusSummary.forEach((item) => {
      orderStatuses[item._id] = item.count;
    });

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalProducts: products.length,
        totalOrders,

        salesValue: financialData.salesValue,
        collectedPayments: financialData.collectedPayments,
        pendingCODAmount: financialData.pendingCODAmount,

        activeOrders:
          orderStatuses.pending +
          orderStatuses.confirmed +
          orderStatuses.shipped,

        orderStatuses,
      },
      recentOrders,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard statistics.",
    });
  }
};

// GET ALL ORDERS (ADMIN ONLY)
const getAllOrders = async (req, res) => {
  try {
    const { search = "", status = "", page = 1, limit = 10 } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (status) {
      const allowedStatuses = [
        "pending",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status filter.",
        });
      }

      filter.orderStatus = status;
    }

    if (search.trim()) {
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { orderId: { $regex: safeSearch, $options: "i" } },
        { "deliveryAddress.fullName": { $regex: safeSearch, $options: "i" } },
        { "deliveryAddress.email": { $regex: safeSearch, $options: "i" } },
      ];
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .populate("user", "fullName email phone")
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber)
        .lean(),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      orders,
      pagination: {
        totalOrders,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalOrders / limitNumber),
        limit: limitNumber,
      },
    });
  } catch (error) {
    console.error("Admin orders fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

// UPDATE ORDER STATUS (ADMIN ONLY)

const updateOrderStatus = async (req, res) => {
  let session;

  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    session = await mongoose.startSession();

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      if (["delivered", "cancelled"].includes(order.orderStatus)) {
        const error = new Error(
          `A ${order.orderStatus} order cannot be updated.`,
        );
        error.statusCode = 400;
        throw error;
      }

      // Restore stock only when order is being cancelled
      if (orderStatus === "cancelled") {
        for (const item of order.items) {
          const result = await Product.updateOne(
            { id: item.productId },
            {
              $inc: {
                stock: item.quantity,
              },
            },
            { session },
          );

          if (result.matchedCount !== 1) {
            console.warn(
              `Product ${item.productId} not found. Stock could not be restored.`,
            );
          }
        }
      }

      order.orderStatus = orderStatus;

      await order.save({ session });

      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Admin order update error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode || error.code === 11000
          ? error.message
          : "Unable to update order status.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// GET ALL CUSTOMERS (ADMIN ONLY)
const getAllCustomers = async (req, res) => {
  try {
    const { search = "", page = 1, limit = 10 } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 10));

    const filter = { role: "user" };

    if (search.trim()) {
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { fullName: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
        { phone: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const [customers, totalCustomers] = await Promise.all([
      User.find(filter)
        .select("fullName email phone isActive createdAt")
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      customers,
      pagination: {
        totalCustomers,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalCustomers / limitNumber),
        limit: limitNumber,
      },
    });
  } catch (error) {
    console.error("Admin customers fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch customers.",
    });
  }
};
// GET ADMIN ANALYTICS
const getAnalytics = async (req, res) => {
  try {
    // Current month se pichhle 5 months tak ka data
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalOrders,
      totalCustomers,
      revenueSummary,
      orderStatusSummary,
      monthlySalesData,
      paymentBreakdown,
      topProducts,
      customerGrowthData,
    ] = await Promise.all([
      Order.countDocuments(),

      User.countDocuments({ role: "user" }),

      // Cancelled orders revenue mein count nahi honge
      Order.aggregate([
        { $match: { orderStatus: { $ne: "cancelled" } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
            paidRevenue: {
              $sum: {
                $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalAmount", 0],
              },
            },
            pendingPayments: {
              $sum: {
                $cond: [
                  { $eq: ["$paymentStatus", "pending"] },
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },
      ]),

      Order.aggregate([
        {
          $group: {
            _id: "$orderStatus",
            count: { $sum: 1 },
          },
        },
      ]),

      // Last 6 months ki sales
      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: "cancelled" },
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            revenue: { $sum: "$totalAmount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),

      // Payment method breakdown
      Order.aggregate([
        { $match: { orderStatus: { $ne: "cancelled" } } },
        {
          $group: {
            _id: "$paymentMethod",
            orders: { $sum: 1 },
            amount: { $sum: "$totalAmount" },
          },
        },
      ]),

      // Best-selling products
      Order.aggregate([
        { $match: { orderStatus: { $ne: "cancelled" } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            name: { $first: "$items.name" },
            category: { $first: "$items.category" },
            brand: { $first: "$items.brand" },
            quantitySold: { $sum: "$items.quantity" },
            revenue: {
              $sum: {
                $multiply: ["$items.price", "$items.quantity"],
              },
            },
          },
        },
        { $sort: { quantitySold: -1 } },
        { $limit: 5 },
      ]),

      // Customer registrations in the last 6 months
      User.aggregate([
        {
          $match: {
            role: "user",
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            customers: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    const revenue = revenueSummary[0] || {
      totalRevenue: 0,
      paidRevenue: 0,
      pendingPayments: 0,
    };

    const statuses = {
      pending: 0,
      confirmed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };

    orderStatusSummary.forEach((item) => {
      statuses[item._id] = item.count;
    });

    // Missing months ko zero values ke saath include karo
    const monthlySales = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const sales = monthlySalesData.find(
        (item) => item._id.year === year && item._id.month === month,
      );

      return {
        year,
        month,
        label: date.toLocaleString("en-IN", { month: "short" }),
        revenue: sales?.revenue || 0,
        orders: sales?.orders || 0,
      };
    });

    const customerGrowth = monthlySales.map((month) => {
      const growth = customerGrowthData.find(
        (item) =>
          item._id.year === month.year && item._id.month === month.month,
      );

      return {
        ...month,
        customers: growth?.customers || 0,
      };
    });

    return res.status(200).json({
      success: true,
      summary: {
        totalOrders,
        totalCustomers,
        totalRevenue: revenue.totalRevenue,
        paidRevenue: revenue.paidRevenue,
        pendingPayments: revenue.pendingPayments,
      },
      orderStatuses: statuses,
      monthlySales,
      paymentBreakdown,
      topProducts,
      customerGrowth,
    });
  } catch (error) {
    console.error("Admin analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load analytics.",
    });
  }
};
module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  getAnalytics,
};

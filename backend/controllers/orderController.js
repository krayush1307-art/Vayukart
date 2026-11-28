const crypto = require("crypto");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
// CREATE NEW ORDER
const createOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { items, deliveryAddress, location, paymentMethod } = req.body;

    // Validate cart
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    // COD only for now
    if (paymentMethod !== "cod") {
      return res.status(400).json({
        success: false,
        message:
          "Online payment is not available yet. Please select Cash on Delivery.",
      });
    }

    // Validate delivery address
    const requiredFields = [
      "fullName",
      "phone",
      "address",
      "city",
      "state",
      "pincode",
    ];

    if (
      !deliveryAddress ||
      requiredFields.some(
        (field) =>
          typeof deliveryAddress[field] !== "string" ||
          !deliveryAddress[field].trim(),
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a complete delivery address.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(deliveryAddress.phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Indian mobile number.",
      });
    }

    if (!/^[1-9]\d{5}$/.test(deliveryAddress.pincode)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid PIN code.",
      });
    }

    // Validate and combine duplicate cart products
    const quantityMap = new Map();

    for (const item of items) {
      const productId = Number(item?.productId);
      const quantity = Number(item?.quantity);

      if (
        !Number.isInteger(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }

      const totalQuantity = (quantityMap.get(productId) || 0) + quantity;

      if (totalQuantity > 99) {
        return res.status(400).json({
          success: false,
          message: "Maximum quantity per product is 99.",
        });
      }

      quantityMap.set(productId, totalQuantity);
    }

    const productIds = [...quantityMap.keys()];

    let createdOrder;

    // All database changes happen in one transaction
    await session.withTransaction(async () => {
      const dbProducts = await Product.find({
        id: { $in: productIds },
        isActive: true,
      }).session(session);

      const productMap = new Map(
        dbProducts.map((product) => [product.id, product]),
      );

      // Verify every product exists and is active
      for (const productId of productIds) {
        if (!productMap.has(productId)) {
          const error = new Error(
            `Product with ID ${productId} was not found or is unavailable.`,
          );
          error.statusCode = 400;
          throw error;
        }
      }

      // Prepare order items using database prices
      const orderItems = [];

      for (const [productId, quantity] of quantityMap) {
        const product = productMap.get(productId);

        if (product.stock < quantity) {
          const error = new Error(
            `Insufficient stock for ${product.name}. Available: ${product.stock}.`,
          );
          error.statusCode = 400;
          throw error;
        }

        orderItems.push({
          productId: product.id,
          name: product.name,
          category: product.category,
          brand: product.brand,
          image: product.image,
          price: product.price,
          quantity,
        });
      }

      // Calculate prices using database product prices
      const subtotal = orderItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      );

      const deliveryCharge = subtotal >= 999 ? 0 : 49;
      const totalAmount = subtotal + deliveryCharge;

      // Validate optional map coordinates
      const latitude = Number(location?.latitude);
      const longitude = Number(location?.longitude);

      const validCoordinates =
        location &&
        location.latitude !== null &&
        location.longitude !== null &&
        location.latitude !== "" &&
        location.longitude !== "" &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 &&
        latitude <= 90 &&
        longitude >= -180 &&
        longitude <= 180;

      // Atomically deduct stock
      for (const item of orderItems) {
        const result = await Product.updateOne(
          {
            id: item.productId,
            isActive: true,
            stock: { $gte: item.quantity },
          },
          {
            $inc: { stock: -item.quantity },
          },
          { session },
        );

        if (result.modifiedCount !== 1) {
          const error = new Error(
            `Stock changed for ${item.name}. Please try again.`,
          );
          error.statusCode = 409;
          throw error;
        }
      }

      // Create order inside the same transaction
      const orders = await Order.create(
        [
          {
            orderId: `VK${Date.now()}${crypto
              .randomBytes(3)
              .toString("hex")
              .toUpperCase()}`,
            user: req.user._id,
            items: orderItems,
            deliveryAddress: {
              fullName: deliveryAddress.fullName.trim(),
              phone: deliveryAddress.phone,
              email:
                typeof deliveryAddress.email === "string"
                  ? deliveryAddress.email.trim().toLowerCase()
                  : "",
              address: deliveryAddress.address.trim(),
              city: deliveryAddress.city.trim(),
              state: deliveryAddress.state.trim(),
              pincode: deliveryAddress.pincode,
              landmark:
                typeof deliveryAddress.landmark === "string"
                  ? deliveryAddress.landmark.trim()
                  : "",
              country: "India",
            },
            location: {
              latitude: validCoordinates ? latitude : null,
              longitude: validCoordinates ? longitude : null,
            },
            paymentMethod: "cod",
            paymentStatus: "pending",
            orderStatus: "confirmed",
            subtotal,
            deliveryCharge,
            totalAmount,
          },
        ],
        { session },
      );

      createdOrder = orders[0];
    });

    return res.status(201).json({
      success: true,
      message: "Your order has been placed successfully!",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to place your order. Please try again.",
    });
  } finally {
    await session.endSession();
  }
};

// GET LOGGED-IN USER'S ORDERS
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Fetch orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};

// CANCEL LOGGED-IN USER'S ORDER
const cancelMyOrder = async (req, res) => {
  let session;

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    session = await mongoose.startSession();

    let cancelledOrder;

    await session.withTransaction(async () => {
      // Find only the logged-in user's order
      const order = await Order.findOne({
        _id: id,
        user: req.user._id,
      }).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      // Only pending or confirmed orders can be cancelled
      if (!["pending", "confirmed"].includes(order.orderStatus)) {
        const error = new Error("This order can no longer be cancelled.");
        error.statusCode = 400;
        throw error;
      }

      // Restore product stock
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
          const error = new Error(`Unable to restore stock for ${item.name}.`);
          error.statusCode = 409;
          throw error;
        }
      }

      // Update order status
      order.orderStatus = "cancelled";

      await order.save({ session });

      cancelledOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Your order has been cancelled successfully.",
      order: cancelledOrder,
    });
  } catch (error) {
    console.error("Customer order cancellation error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to cancel your order. Please try again.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  cancelMyOrder,
};

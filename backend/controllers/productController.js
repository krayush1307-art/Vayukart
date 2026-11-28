const Product = require("../models/Product");

// GET ALL ACTIVE PRODUCTS (CUSTOMER)
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .sort({ id: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Fetch products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products.",
    });
  }
};

// GET SINGLE PRODUCT
const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({
      id: Number(req.params.id),
      isActive: true,
    }).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Fetch product error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch product.",
    });
  }
};

// GET ALL PRODUCTS (ADMIN)
const getAllProductsAdmin = async (req, res) => {
  try {
    const { search = "", category = "" } = req.query;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (search.trim()) {
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { brand: { $regex: safeSearch, $options: "i" } },
        { category: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Admin products fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products.",
    });
  }
};

// CREATE PRODUCT (ADMIN)
const createProduct = async (req, res) => {
  try {
    const { name, category, brand, price, image, description, stock } =
      req.body;

    if (!name || !category || !brand || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, category, brand and price are required.",
      });
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock ?? 0);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid price.",
      });
    }

    if (!Number.isInteger(numericStock) || numericStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid stock quantity.",
      });
    }

    const latestProduct = await Product.findOne()
      .sort({ id: -1 })
      .select("id")
      .lean();

    const nextId = (latestProduct?.id || 0) + 1;

    const product = await Product.create({
      id: nextId,
      name: name.trim(),
      category: category.trim(),
      brand: brand.trim(),
      price: numericPrice,
      image: image || "",
      description: description || "",
      stock: numericStock,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    console.error("Create product error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create product.",
    });
  }
};

// UPDATE PRODUCT (ADMIN)
const updateProduct = async (req, res) => {
  try {
    const productId = Number(req.params.id);

    const product = await Product.findOne({ id: productId });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const allowedFields = [
      "name",
      "category",
      "brand",
      "price",
      "image",
      "description",
      "stock",
      "isActive",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    if (!Number.isFinite(product.price) || product.price < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product price.",
      });
    }

    if (!Number.isInteger(product.stock) || product.stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock quantity.",
      });
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update product.",
    });
  }
};

// DELETE PRODUCT (SOFT DELETE)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOne({
      id: Number(req.params.id),
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    product.isActive = false;
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product removed from the store successfully.",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete product.",
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  getAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
};

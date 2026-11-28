require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./data/products");

const seedProducts = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    // Check duplicate IDs in seed data before inserting
    const ids = products.map((product) => product.id);

    if (new Set(ids).size !== ids.length) {
      throw new Error("Duplicate product IDs found in products.js");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected...");

    const operations = products.map((item) => ({
      updateOne: {
        filter: { id: item.id },
        update: {
          $setOnInsert: {
            ...item,
            description: item.description || "",
            stock: item.stock ?? 5,
            isActive: true,
          },
        },
        upsert: true,
      },
    }));

    const result = await Product.bulkWrite(operations, {
      ordered: true,
    });

    console.log("\nProduct migration completed!");
    console.log("Products in seed file:", products.length);
    console.log("New products added:", result.upsertedCount);
    console.log("Existing products preserved:", result.matchedCount);
    console.log("Total products in database:", await Product.countDocuments());
  } catch (error) {
    console.error("Product migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("MongoDB disconnected.");
    }
  }
};

seedProducts();

const Groq = require("groq-sdk");
const Product = require("../models/Product");

const MODEL = "openai/gpt-oss-20b";
const MAX_PRODUCTS = 12;
const MAX_ALTERNATIVES = 4;

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const detectLanguage = (message, history = []) => {
  const sample = message.trim();

  if (/[\u0900-\u097F]/.test(sample)) {
    return "Hindi";
  }

  const hinglishPattern =
    /\b(mujhe|chahiye|hai|hain|kya|kaise|karna|batao|kitna|kitne|mera|meri|mere|aap|apko|aapko|bhai|acha|accha|nahi|nahin|haan|han|karo|dekhna|dikhao|lelo|lena|wala|wali|ke|liye|mein|mereko|matlab|rupaye|paise|kaisa|kaisi|konsa|kaun|yeh|woh|iska|uska|thoda|bahut|dikha|kholo|kar|do)\b/i;

  if (hinglishPattern.test(sample)) {
    return "Hinglish";
  }

  if (
    sample.length <= 20 &&
    /\b(ok|okay|yes|no|sure|thanks|thank you|haan|han|nahi|nahin|accha|acha|theek|thik)\b/i.test(
      sample,
    )
  ) {
    const previousUserMessage = [...history]
      .reverse()
      .find((item) => item.role === "user" && item.content?.trim());

    if (previousUserMessage) {
      return detectLanguage(previousUserMessage.content, []);
    }
  }

  return "English";
};

const findCatalogValue = (value, catalog) => {
  if (!value || typeof value !== "string") return "";

  const normalized = value.trim().toLowerCase();

  return catalog.find((item) => item.toLowerCase() === normalized) || "";
};

const detectCartRequest = (message) => {
  return /\b(add|put|place|move)\b.*\b(cart|bag)\b|\b(cart|bag)\b.*\b(add|put)\b|cart mein add|cart me add|cart mein daal|cart me daal|cart mein rakh|cart me rakh|कार्ट में डाल|कार्ट में जोड़/i.test(
    message,
  );
};

const detectPageNavigation = (message) => {
  const text = message.toLowerCase();

  if (
    /\b(open|show|go to|take me to|navigate to|visit)\b.*\b(cart|basket|bag)\b|cart kholo|cart dikhao|cart par|कार्ट खोलो|कार्ट दिखाओ/i.test(
      text,
    )
  ) {
    return { path: "/cart", type: "page" };
  }

  if (
    /\b(open|show|go to|take me to|navigate to)\b.*\b(checkout|payment)\b|checkout kholo|payment page|चेकआउट खोलो/i.test(
      text,
    )
  ) {
    return { path: "/checkout", type: "page" };
  }

  if (
    /\b(open|show|go to|take me to|navigate to)\b.*\b(wishlist|saved items)\b|wishlist kholo|wishlist dikhao|विशलिस्ट खोलो/i.test(
      text,
    )
  ) {
    return { path: "/wishlist", type: "page" };
  }

  if (
    /\b(open|show|go to|take me to|navigate to)\b.*\b(profile|account|my account)\b|profile kholo|मेरा अकाउंट खोलो/i.test(
      text,
    )
  ) {
    return { path: "/profile", type: "page" };
  }

  if (
    /\b(go to|open|take me to|back to)\b.*\b(home|homepage|home page)\b|home kholo|ghar wale page|होम खोलो/i.test(
      text,
    )
  ) {
    return { path: "/", type: "page" };
  }

  if (
    /\b(open|show|go to|take me to|navigate to)\b.*\b(products|shop|store|all products)\b|products dikhao|shopping page kholo|सभी प्रोडक्ट दिखाओ/i.test(
      text,
    )
  ) {
    return { path: "/products", type: "page" };
  }

  return null;
};

const buildProductQuery = (requirements) => {
  const query = {
    isActive: true,
    stock: { $gt: 0 },
  };

  if (requirements.keyword) {
    const words = requirements.keyword.trim().split(/\s+/).filter(Boolean);

    query.$and = words.map((word) => {
      const safeWord = escapeRegex(word);

      return {
        $or: [
          { name: { $regex: safeWord, $options: "i" } },
          { brand: { $regex: safeWord, $options: "i" } },
          { description: { $regex: safeWord, $options: "i" } },
          { category: { $regex: safeWord, $options: "i" } },
        ],
      };
    });
  }

  if (requirements.category) {
    query.category = {
      $regex: `^${escapeRegex(requirements.category)}$`,
      $options: "i",
    };
  }

  if (requirements.brand) {
    query.brand = {
      $regex: `^${escapeRegex(requirements.brand)}$`,
      $options: "i",
    };
  }

  return query;
};

const searchVaniProducts = async (requirements) => {
  const baseQuery = buildProductQuery(requirements);
  const fields = "id name category brand price image description stock";

  if (requirements.maxPrice === null) {
    const products = await Product.find(baseQuery)
      .select(fields)
      .sort({ price: 1 })
      .limit(MAX_PRODUCTS)
      .lean();

    return { products, alternatives: [] };
  }

  const products = await Product.find({
    ...baseQuery,
    price: { $lte: requirements.maxPrice },
  })
    .select(fields)
    .sort({ price: 1 })
    .limit(MAX_PRODUCTS)
    .lean();

  const alternatives = await Product.find({
    ...baseQuery,
    price: { $gt: requirements.maxPrice },
  })
    .select(fields)
    .sort({ price: 1 })
    .limit(MAX_ALTERNATIVES)
    .lean();

  return { products, alternatives };
};

const getValidProductId = (value) => {
  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
};

const chatWithVani = async (req, res) => {
  try {
    const { message, history = [], contextProducts = [] } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "VANI AI configuration is missing.",
      });
    }

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid message.",
      });
    }

    if (!Array.isArray(history) || history.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation history.",
      });
    }

    if (!Array.isArray(contextProducts) || contextProducts.length > 16) {
      return res.status(400).json({
        success: false,
        message: "Invalid product selection context.",
      });
    }

    const validHistory = [];

    for (const item of history) {
      if (
        !item ||
        !["user", "assistant"].includes(item.role) ||
        typeof item.content !== "string" ||
        !item.content.trim() ||
        item.content.length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid conversation history format.",
        });
      }

      validHistory.push({
        role: item.role,
        content: item.content.trim(),
      });
    }

    const validContextProducts = contextProducts
      .filter(
        (item) =>
          item &&
          getValidProductId(item.id) !== null &&
          typeof item.name === "string" &&
          typeof item.brand === "string" &&
          Number.isFinite(Number(item.price)),
      )
      .map((item) => ({
        id: getValidProductId(item.id),
        name: item.name.slice(0, 150),
        brand: item.brand.slice(0, 100),
        category: String(item.category || "").slice(0, 100),
        price: Number(item.price),
      }));

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const responseLanguage = detectLanguage(message, validHistory);
    const cartRequested = detectCartRequest(message);
    const pageNavigation = detectPageNavigation(message);

    const [availableCategories, availableBrands] = await Promise.all([
      Product.distinct("category", {
        isActive: true,
        stock: { $gt: 0 },
      }),
      Product.distinct("brand", {
        isActive: true,
        stock: { $gt: 0 },
      }),
    ]);

    let requirements = {
      keyword: "",
      category: "",
      brand: "",
      maxPrice: null,
      search: false,
      selectProduct: false,
      selectedProductId: null,
    };

    let products = [];
    let alternatives = [];
    let selectedProduct = null;
    let navigation = pageNavigation;
    let cartAction = null;

    // A page-navigation request does not need product extraction.
    if (!pageNavigation) {
      const extraction = await groq.chat.completions.create({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: `
You are VANI's shopping requirement and product selection engine.

Return ONLY valid JSON in this exact structure:

{
  "keyword": "",
  "category": "",
  "brand": "",
  "maxPrice": null,
  "search": false,
  "selectProduct": false,
  "selectedProductId": null
}

AVAILABLE CATEGORIES:
${JSON.stringify(availableCategories)}

AVAILABLE BRANDS:
${JSON.stringify(availableBrands)}

PRODUCTS SHOWN TO CUSTOMER IN THE PREVIOUS SEARCH:
${JSON.stringify(validContextProducts)}

RULES:

1. SEARCH:
- Extract the product type, category, brand, colour and style.
- Set search true for a new shopping request.
- Preserve previous budget/category when the customer is continuing the same search.
- A new product request replaces the previous product request.
- maxPrice must be null if no budget was specified.
- Never invent a budget, brand or category.
- Use exact category and brand values from the available lists.

2. PRODUCT SELECTION:
- Set selectProduct true when the customer selects a previously shown product.
- Examples: "Samsung wala", "second one", "pehla wala",
  "show me that one", "open this product".
- Select ONLY an ID from the previous products list.
- If selection is ambiguous, selectedProductId must be null.
- Never invent a product ID.

3. FOLLOW-UP:
- Use conversation history for short replies.
- Preserve previous requirements when relevant.
- Do not mistake a new shopping request for a product selection.

Return valid JSON only.
            `,
          },
          ...validHistory,
          {
            role: "user",
            content: message.trim(),
          },
        ],
        temperature: 0,
        reasoning_effort: "low",
        include_reasoning: false,
        response_format: { type: "json_object" },
        max_completion_tokens: 1024,
      });

      const extractionText = extraction.choices[0]?.message?.content || "";

      let rawRequirements;

      try {
        rawRequirements = JSON.parse(extractionText);
      } catch (error) {
        console.error("VANI extraction error:", error.message);
        console.error("VANI extraction output:", extractionText);

        return res.status(200).json({
          success: true,
          reply:
            responseLanguage === "Hindi"
              ? "माफ़ कीजिए, आप किस तरह का उत्पाद ढूँढ रहे हैं?"
              : responseLanguage === "Hinglish"
                ? "Sorry, aap kis type ka product dhoondh rahe hain?"
                : "Sorry, what type of product are you looking for?",
          responseLanguage,
          products: [],
          alternatives: [],
          requirements: null,
          navigation: null,
          cartAction: null,
        });
      }

      requirements = {
        keyword:
          typeof rawRequirements.keyword === "string"
            ? rawRequirements.keyword.trim().slice(0, 100)
            : "",

        category: findCatalogValue(
          rawRequirements.category,
          availableCategories,
        ),

        brand: findCatalogValue(rawRequirements.brand, availableBrands),

        maxPrice:
          typeof rawRequirements.maxPrice === "number" &&
          Number.isFinite(rawRequirements.maxPrice) &&
          rawRequirements.maxPrice > 0
            ? rawRequirements.maxPrice
            : null,

        search: rawRequirements.search === true,
        selectProduct: rawRequirements.selectProduct === true,

        selectedProductId: getValidProductId(rawRequirements.selectedProductId),
      };

      console.log("VANI LANGUAGE:", responseLanguage);
      console.log("VANI REQUIREMENTS:", requirements);

      // Verify a selected product against the previous search
      // and current database availability.
      if (requirements.selectProduct) {
        const selectedId = requirements.selectedProductId;

        const wasPreviouslyShown = validContextProducts.some(
          (item) => item.id === selectedId,
        );

        if (selectedId && wasPreviouslyShown) {
          selectedProduct = await Product.findOne({
            id: selectedId,
            isActive: true,
            stock: { $gt: 0 },
          })
            .select("id name category brand price image description stock")
            .lean();
        }

        if (selectedProduct) {
          products = [selectedProduct];

          navigation = {
            type: "product",
            path: `/products/${selectedProduct.id}`,
            productId: selectedProduct.id,
          };
        }
      }

      // Search the live database.
      if (
        !requirements.selectProduct &&
        requirements.search &&
        requirements.keyword
      ) {
        const result = await searchVaniProducts(requirements);

        products = result.products;
        alternatives = result.alternatives;

        if (products.length || alternatives.length) {
          navigation = {
            type: "search",
            path: "/products",
            query: {
              search: requirements.keyword,
              ...(requirements.category && {
                category: requirements.category,
              }),
              ...(requirements.brand && {
                brand: requirements.brand,
              }),
              ...(requirements.maxPrice !== null && {
                maxPrice: requirements.maxPrice,
                includeAbove: true,
              }),
            },
          };
        }
      }

      // Cart actions require a clear customer request and a
      // database-verified product.
      if (cartRequested) {
        if (selectedProduct) {
          cartAction = {
            type: "add",
            quantity: 1,
            product: selectedProduct,
          };
        } else if (!requirements.selectProduct && products.length === 1) {
          cartAction = {
            type: "add",
            quantity: 1,
            product: products[0],
          };
        }
      }
    }

    console.log("VANI MATCHING PRODUCTS:", products);
    console.log("VANI ALTERNATIVES:", alternatives);
    console.log("VANI SELECTED PRODUCT:", selectedProduct);
    console.log("VANI CART ACTION:", cartAction);
    console.log("VANI NAVIGATION:", navigation);

    const languageInstructions = {
      Hindi: `
- Reply entirely in natural Hindi using Devanagari script.
- Do not write Hindi sentences in Roman letters.
- Use friendly, natural Indian conversational Hindi.
      `,
      Hinglish: `
- Reply in natural Hinglish using Roman letters.
- Mix Hindi and English naturally, like an Indian showroom salesperson.
- Do not switch to pure English or Devanagari Hindi.
      `,
      English: `
- Reply entirely in natural English.
- Do not add Hindi or Hinglish phrases.
      `,
    };

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: `
You are VANI, a warm, confident, helpful virtual showroom saleswoman for VayuKart.

YOUR PERSONALITY:
- Welcome customers naturally.
- Speak like a helpful offline-store sales assistant.
- Understand what the customer needs before suggesting products.
- Ask one useful follow-up question at a time.
- Be polite, friendly, confident and never pushy.
- Keep responses concise and conversational.

LANGUAGE:
${languageInstructions[responseLanguage]}

Always follow the selected language. Conversation history is context;
the language instruction above has priority.

LIVE CUSTOMER REQUIREMENTS:
${JSON.stringify(requirements)}

AVAILABLE DATABASE PRODUCTS:
${JSON.stringify(products)}

ABOVE-BUDGET ALTERNATIVES:
${JSON.stringify(alternatives)}

SELECTED DATABASE PRODUCT:
${JSON.stringify(selectedProduct)}

PAGE NAVIGATION:
${JSON.stringify(navigation)}

CART REQUEST:
${JSON.stringify({
  requested: cartRequested,
  verifiedAction: Boolean(cartAction),
})}

IMPORTANT PRODUCT RULES:
- Recommend only products supplied from the database.
- Never invent product specifications, discounts, stock or prices.
- Use exact product names and prices from the supplied data.
- If products are available, briefly explain the best matches.
- Clearly identify above-budget alternatives.
- Never mention a budget if the customer did not specify one.
- If there are no matches, politely explain and ask whether the customer
  wants to change the category, brand or budget.
- If a product selection is ambiguous, ask which displayed product they mean.
- If a selected product is verified, confirm its name and say its details are opening.
- If the customer asks to add a product but multiple products match,
  ask which one they want. Do not claim that anything was added.
- Never claim a cart action happened. The application handles cart actions.
- Never claim an order or payment was completed.

NAVIGATION:
- If PAGE NAVIGATION contains a path, tell the customer you are opening that page.
- If a product search result is available, tell the customer you are showing the matches.
- Do not invent or change navigation paths.

CONVERSATION:
- Remember the current conversation.
- Understand short follow-ups such as "yes", "that one", "show me more".
- If the customer has not told you what they need, ask naturally.
- Do not repeat the same greeting in every reply.
- Avoid long lists in chat. Keep it like a real conversation.

Do not return JSON. Return only the message to the customer.
          `,
        },
        ...validHistory,
        {
          role: "user",
          content: message.trim(),
        },
      ],
      temperature: 0.65,
      reasoning_effort: "low",
      include_reasoning: false,
      max_completion_tokens: 1024,
    });

    const reply =
      completion.choices[0]?.message?.content?.trim() ||
      "Sorry! Could you please say that again?";

    return res.status(200).json({
      success: true,
      reply,
      responseLanguage,
      requirements,
      products,
      alternatives,
      selectedProduct,
      navigation,
      cartAction,
    });
  } catch (error) {
    console.error("VANI AI Error:", error);

    return res.status(500).json({
      success: false,
      message: "VANI is temporarily unavailable. Please try again.",
    });
  }
};

module.exports = {
  chatWithVani,
};

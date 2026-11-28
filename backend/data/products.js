const products = [
  // EXISTING 6 PRODUCTS — preserve these IDs
  {
    id: 1,
    name: "Premium Wireless Headphones",
    category: "Electronics",
    brand: "SoundCore",
    price: 2999,
    image: "/images/headphones.png",
  },
  {
    id: 2,
    name: "Smart Watch Series X",
    category: "Electronics",
    brand: "TechPro",
    price: 4999,
    image: "/images/smartwatch.png",
  },
  {
    id: 3,
    name: "Urban Running Sneakers",
    category: "Footwear",
    brand: "UrbanStep",
    price: 3499,
    image: "/images/sneakers.png",
  },
  {
    id: 4,
    name: "Next-Gen Tech Essentials",
    category: "Electronics",
    brand: "TechPro",
    price: 2299,
    image: "/images/electronics.png",
  },
  {
    id: 5,
    name: "Everyday Style Collection",
    category: "Fashion",
    brand: "UrbanStep",
    price: 1799,
    image: "/images/fashion.png",
  },
  {
    id: 6,
    name: "Modern Home Essentials",
    category: "Home & Living",
    brand: "Vayu Living",
    price: 2599,
    image: "/images/home-living.png",
  },

  // SAREES — IDs 7–12
  {
    id: 7,
    name: "Traditional Banarasi Silk Saree",
    category: "Fashion",
    brand: "Rangriti",
    price: 1899,
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    description:
      "Traditional silk-look saree for festive and wedding occasions.",
    stock: 12,
  },
  {
    id: 8,
    name: "Elegant Floral Printed Saree",
    category: "Fashion",
    brand: "Aarika",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    description: "Floral printed saree for casual and family occasions.",
    stock: 10,
  },
  {
    id: 9,
    name: "Women's Georgette Party Saree",
    category: "Fashion",
    brand: "Ethnic Aura",
    price: 1599,
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    description: "Party-wear georgette-style saree with an elegant look.",
    stock: 8,
  },
  {
    id: 10,
    name: "Classic Cotton Daily Wear Saree",
    category: "Fashion",
    brand: "Sutraa",
    price: 899,
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    description: "Comfortable cotton-style saree for everyday use.",
    stock: 15,
  },
  {
    id: 11,
    name: "Designer Embroidered Saree",
    category: "Fashion",
    brand: "Rangriti",
    price: 2499,
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    description: "Embroidered designer-style saree for special occasions.",
    stock: 6,
  },
  {
    id: 12,
    name: "Lightweight Chiffon Saree",
    category: "Fashion",
    brand: "Aarika",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    description: "Lightweight chiffon-style saree for comfortable styling.",
    stock: 9,
  },

  // SHIRTS & T-SHIRTS — IDs 13–18
  {
    id: 13,
    name: "Men's Classic Casual Shirt",
    category: "Fashion",
    brand: "UrbanWear",
    price: 999,
    image:
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=80",
    description: "Classic casual shirt for everyday and weekend wear.",
    stock: 12,
  },
  {
    id: 14,
    name: "Men's Slim Fit Formal Shirt",
    category: "Fashion",
    brand: "StyleHub",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=80",
    description: "Slim-fit formal shirt suitable for office and events.",
    stock: 10,
  },
  {
    id: 15,
    name: "Women's Casual Cotton Shirt",
    category: "Fashion",
    brand: "ModeLine",
    price: 899,
    image:
      "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=800&q=80",
    description: "Casual cotton shirt for everyday styling.",
    stock: 8,
  },
  {
    id: 16,
    name: "Unisex Graphic T-Shirt",
    category: "Fashion",
    brand: "UrbanWear",
    price: 499,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
    description: "Comfortable graphic T-shirt for casual outfits.",
    stock: 20,
  },
  {
    id: 17,
    name: "Men's Premium Polo T-Shirt",
    category: "Fashion",
    brand: "StyleHub",
    price: 799,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
    description: "Smart casual polo T-shirt for daily wear.",
    stock: 14,
  },
  {
    id: 18,
    name: "Women's Oversized T-Shirt",
    category: "Fashion",
    brand: "ModeLine",
    price: 699,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
    description: "Relaxed oversized T-shirt for casual styling.",
    stock: 11,
  },

  // FROCKS & DRESSES — IDs 19–23
  {
    id: 19,
    name: "Girls Floral Party Frock",
    category: "Fashion",
    brand: "LittleBloom",
    price: 899,
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
    description: "Floral party frock for celebrations and family functions.",
    stock: 8,
  },
  {
    id: 20,
    name: "Women's Casual Summer Dress",
    category: "Fashion",
    brand: "ModeLine",
    price: 1199,
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
    description: "Light casual summer dress for everyday outings.",
    stock: 10,
  },
  {
    id: 21,
    name: "Girls Cotton Printed Frock",
    category: "Fashion",
    brand: "LittleBloom",
    price: 649,
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
    description: "Printed cotton-style frock for comfortable daily wear.",
    stock: 12,
  },
  {
    id: 22,
    name: "Women's Elegant Maxi Dress",
    category: "Fashion",
    brand: "Aarika",
    price: 1599,
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
    description: "Elegant maxi dress for parties and evening outings.",
    stock: 7,
  },
  {
    id: 23,
    name: "Girls Traditional Ethnic Frock",
    category: "Fashion",
    brand: "LittleBloom",
    price: 1099,
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
    description: "Traditional ethnic-style frock for festive occasions.",
    stock: 9,
  },

  // MOBILES — IDs 24–28
  {
    id: 24,
    name: "Nova 5G Smartphone 128GB",
    category: "Electronics",
    brand: "NovaTech",
    price: 12999,
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    description: "5G smartphone with 128GB storage. Demo catalogue product.",
    stock: 6,
  },
  {
    id: 25,
    name: "PixelPro Android Smartphone",
    category: "Electronics",
    brand: "PixelPro",
    price: 15999,
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    description: "Android smartphone for everyday communication and apps.",
    stock: 5,
  },
  {
    id: 26,
    name: "Orbit Lite Smartphone 64GB",
    category: "Electronics",
    brand: "Orbit",
    price: 8999,
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    description:
      "Entry-level smartphone with 64GB storage. Demo catalogue product.",
    stock: 9,
  },
  {
    id: 27,
    name: "MaxView 5G Smartphone",
    category: "Electronics",
    brand: "MaxView",
    price: 18999,
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    description: "5G smartphone for browsing, communication and entertainment.",
    stock: 4,
  },
  {
    id: 28,
    name: "Connect Plus Smartphone 128GB",
    category: "Electronics",
    brand: "Connect",
    price: 10999,
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    description: "Smartphone with 128GB storage. Demo catalogue product.",
    stock: 7,
  },

  // SHOES — IDs 29–33
  {
    id: 29,
    name: "Men's Everyday Running Shoes",
    category: "Footwear",
    brand: "UrbanStep",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    description: "Everyday running shoes for casual fitness activities.",
    stock: 10,
  },
  {
    id: 30,
    name: "Women's Casual Sneakers",
    category: "Footwear",
    brand: "StepUp",
    price: 1799,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    description: "Casual sneakers for daily outings and relaxed outfits.",
    stock: 8,
  },
  {
    id: 31,
    name: "Men's Sports Training Shoes",
    category: "Footwear",
    brand: "ActiveFit",
    price: 2199,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    description: "Sports-style shoes for training and active routines.",
    stock: 7,
  },
  {
    id: 32,
    name: "Women's Comfort Walking Shoes",
    category: "Footwear",
    brand: "StepUp",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    description: "Comfort-focused walking shoes for everyday use.",
    stock: 11,
  },
  {
    id: 33,
    name: "Classic Casual Canvas Shoes",
    category: "Footwear",
    brand: "UrbanStep",
    price: 999,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    description: "Classic canvas-style shoes for casual outfits.",
    stock: 13,
  },

  // SMARTWATCHES — IDs 34–37
  {
    id: 34,
    name: "FitTrack Smartwatch Pro",
    category: "Electronics",
    brand: "FitTrack",
    price: 2499,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    description: "Smartwatch-style wearable for everyday use.",
    stock: 8,
  },
  {
    id: 35,
    name: "ActiveTime Fitness Smartwatch",
    category: "Electronics",
    brand: "ActiveTime",
    price: 1799,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    description: "Fitness-oriented smartwatch-style wearable.",
    stock: 10,
  },
  {
    id: 36,
    name: "Classic Round Dial Smartwatch",
    category: "Electronics",
    brand: "TechPro",
    price: 3299,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    description: "Round-dial smartwatch-style wearable for daily styling.",
    stock: 6,
  },
  {
    id: 37,
    name: "Pulse Mini Smartwatch",
    category: "Electronics",
    brand: "Pulse",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    description: "Compact smartwatch-style wearable. Demo catalogue product.",
    stock: 9,
  },

  // HEADPHONES — IDs 38–41
  {
    id: 38,
    name: "BassBeat Wireless Headphones",
    category: "Electronics",
    brand: "BassBeat",
    price: 1999,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    description: "Wireless over-ear headphones for everyday listening.",
    stock: 9,
  },
  {
    id: 39,
    name: "StudioSound Over-Ear Headphones",
    category: "Electronics",
    brand: "StudioSound",
    price: 2799,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    description: "Over-ear headphones with a studio-inspired design.",
    stock: 6,
  },
  {
    id: 40,
    name: "AirTone Bluetooth Headphones",
    category: "Electronics",
    brand: "AirTone",
    price: 1599,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    description: "Bluetooth headphones for music and everyday entertainment.",
    stock: 12,
  },
  {
    id: 41,
    name: "DeepBass Wireless Headphones",
    category: "Electronics",
    brand: "BassBeat",
    price: 2299,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    description: "Wireless headphones with a bass-focused product positioning.",
    stock: 7,
  },

  // HOME & LIVING — IDs 42–46
  {
    id: 42,
    name: "Modern Decorative Table Lamp",
    category: "Home & Living",
    brand: "Vayu Living",
    price: 999,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    description: "Decorative table lamp for living rooms and bedrooms.",
    stock: 10,
  },
  {
    id: 43,
    name: "Minimalist Sofa Cushion Set",
    category: "Home & Living",
    brand: "CasaNest",
    price: 799,
    image:
      "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80",
    description: "Decorative cushion set for home interiors.",
    stock: 15,
  },
  {
    id: 44,
    name: "Modern Ceramic Flower Vase",
    category: "Home & Living",
    brand: "CasaNest",
    price: 599,
    image:
      "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=80",
    description: "Decorative ceramic-style vase for home display.",
    stock: 12,
  },
  {
    id: 45,
    name: "Soft Textured Floor Rug",
    category: "Home & Living",
    brand: "Vayu Living",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=800&q=80",
    description: "Textured floor rug for living spaces and bedrooms.",
    stock: 7,
  },
  {
    id: 46,
    name: "Contemporary Wall Decor",
    category: "Home & Living",
    brand: "CasaNest",
    price: 1199,
    image:
      "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80",
    description: "Contemporary decorative wall art for home interiors.",
    stock: 8,
  },
];

module.exports = products;

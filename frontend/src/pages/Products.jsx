import { useMemo, useState, useEffect } from "react";
import axios from "axios";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../components/CartContext";
import { useWishlist } from "../components/WishlistContext";
import { useTheme } from "../components/ThemeContext";

import {
  Search,
  SlidersHorizontal,
  Star,
  ArrowUpDown,
  X,
  Heart,
  ShoppingCart,
  Check,
  Sparkles,
  Tag,
  Clock3,
} from "lucide-react";

import headphonesImg from "../assets/headphones.png";
import smartwatchImg from "../assets/smartwatch.png";
import sneakersImg from "../assets/sneakers.png";

import electronicsImg from "../assets/categories/electronics.png";
import fashionImg from "../assets/categories/fashion.png";
import homeImg from "../assets/categories/home-living.png";

const API_URL = "https://vayukart-backend.onrender.com/api/products";

const productExtras = {
  1: { oldPrice: 3999, rating: 4.8, reviews: 248, tag: "BESTSELLER" },
  2: { oldPrice: 5999, rating: 4.7, reviews: 186, tag: "TRENDING" },
  3: { oldPrice: 4499, rating: 4.9, reviews: 312, tag: "POPULAR" },
  4: { oldPrice: 2999, rating: 4.5, reviews: 94, tag: "NEW" },
  5: { oldPrice: 2499, rating: 4.6, reviews: 157, tag: "POPULAR" },
  6: { oldPrice: 3299, rating: 4.4, reviews: 82, tag: "NEW" },
};

const localProductImages = {
  1: headphonesImg,
  2: smartwatchImg,
  3: sneakersImg,
  4: electronicsImg,
  5: fashionImg,
  6: homeImg,
};

const getProductDate = (product) => {
  const dateValue =
    product.createdAt ||
    product.created_at ||
    product.updatedAt ||
    product.updated_at;

  if (dateValue) {
    const date = new Date(dateValue);

    if (!Number.isNaN(date.getTime())) {
      return date.getTime();
    }
  }

  if (typeof product._id === "string" && /^[a-f\d]{24}$/i.test(product._id)) {
    return parseInt(product._id.substring(0, 8), 16) * 1000;
  }

  return 0;
};

const parsePrice = (value) => {
  const price = Number(String(value ?? 0).replace(/,/g, ""));
  return Number.isFinite(price) && price >= 0 ? price : 0;
};

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const { cartItems, addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Products");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState("featured");

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [includeAboveBudget, setIncludeAboveBudget] = useState(false);
  const [offerOnly, setOfferOnly] = useState(false);

  // Read filters from URL.
  useEffect(() => {
    const searchQuery = searchParams.get("search");
    const categoryQuery = searchParams.get("category");
    const budgetQuery = searchParams.get("maxPrice");
    const includeAbove = searchParams.get("includeAbove");
    const sortQuery = searchParams.get("sort");
    const offersQuery = searchParams.get("offers");

    setSearch(searchQuery || "");
    setCategory(categoryQuery || "All Products");
    setSelectedBrands([]);
    setMinRating(0);

    setSort(sortQuery === "newest" ? "newest" : "featured");

    if (
      budgetQuery !== null &&
      budgetQuery.trim() !== "" &&
      Number.isFinite(Number(budgetQuery)) &&
      Number(budgetQuery) >= 0
    ) {
      setMaxPrice(Number(budgetQuery));
    } else {
      setMaxPrice(10000);
    }

    setIncludeAboveBudget(includeAbove === "true");
    setOfferOnly(offersQuery === "true");
  }, [searchParams]);

  // Fetch products from MongoDB.
  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setApiError("");

        const response = await axios.get(API_URL, {
          signal: controller.signal,
        });

        const databaseProducts = Array.isArray(response.data?.products)
          ? response.data.products
          : [];

        const formattedProducts = databaseProducts.map((product) => {
          const id = product.id ?? product._id;
          const extras = productExtras[id] || {};

          const image = product.image?.startsWith("http")
            ? product.image
            : localProductImages[id] || product.image || "";

          return {
            ...product,
            id,
            price: parsePrice(product.price),
            oldPrice: parsePrice(
              extras.oldPrice || product.oldPrice || product.price,
            ),
            rating: extras.rating || product.rating || 0,
            reviews: extras.reviews || product.reviews || 0,
            tag: extras.tag || product.tag || "NEW",
          };
        });

        setProducts(formattedProducts);
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          console.error("Products fetch error:", error);

          setApiError(
            error.response?.data?.message ||
              "Unable to load products. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, []);

  const brands = useMemo(
    () => [
      ...new Set(products.map((product) => product.brand).filter(Boolean)),
    ],
    [products],
  );

  const categories = useMemo(
    () => [
      "All Products",
      ...new Set(products.map((product) => product.category).filter(Boolean)),
    ],
    [products],
  );

  const matchingProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        [product.name, product.category, product.brand, product.description]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(normalizedSearch),
          );

      const matchesCategory =
        category === "All Products" ||
        product.category?.toLowerCase() === category.toLowerCase();

      const matchesBrand =
        selectedBrands.length === 0 || selectedBrands.includes(product.brand);

      const matchesRating = product.rating >= minRating;

      return matchesSearch && matchesCategory && matchesBrand && matchesRating;
    });
  }, [products, search, category, selectedBrands, minRating]);

  const filteredProducts = useMemo(() => {
    let result = matchingProducts.filter((product) => {
      const matchesBudget = product.price <= maxPrice;
      const hasDiscount = Number(product.oldPrice) > Number(product.price);
      const matchesOffer = !offerOnly || hasDiscount;

      return matchesBudget && matchesOffer;
    });

    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sort === "newest") {
      result.sort((a, b) => getProductDate(b) - getProductDate(a));
    }

    return result;
  }, [matchingProducts, maxPrice, sort, offerOnly]);

  const alternativeProducts = useMemo(() => {
    if (!includeAboveBudget) return [];

    return matchingProducts
      .filter((product) => product.price > maxPrice)
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
  }, [matchingProducts, maxPrice, includeAboveBudget]);

  const toggleBrand = (brand) => {
    setSelectedBrands((current) =>
      current.includes(brand)
        ? current.filter((item) => item !== brand)
        : [...current, brand],
    );
  };

  const clearFilters = () => {
    setSearchParams({});
    setSearch("");
    setCategory("All Products");
    setSelectedBrands([]);
    setMaxPrice(10000);
    setMinRating(0);
    setSort("featured");
    setIncludeAboveBudget(false);
    setOfferOnly(false);
  };

  const surface = isDark
    ? "border-white/10 bg-[#111A2D]"
    : "border-slate-200 bg-white";

  const mutedText = isDark ? "text-slate-400" : "text-slate-500";
  const headingText = isDark ? "text-white" : "text-slate-900";

  const imageBackground = isDark
    ? "bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.75)_0%,_rgba(23,36,61,1)_72%)]"
    : "bg-[radial-gradient(ellipse_at_center,_rgba(147,197,253,0.75)_0%,_rgba(239,246,255,1)_72%)]";

  // Product card.
  const ProductCard = ({ product, isAlternative = false }) => {
    const productIsWishlisted = isWishlisted(product.id);

    const cartQuantity =
      cartItems.find((item) => item.id === product.id)?.quantity || 0;

    const discount =
      product.oldPrice > product.price
        ? Math.round(
            ((product.oldPrice - product.price) / product.oldPrice) * 100,
          )
        : 0;

    return (
      <article
        className={`group relative min-w-0 overflow-hidden rounded-xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:rounded-2xl ${
          isDark
            ? "border-white/10 bg-[#111A2D] hover:shadow-black/20"
            : "border-slate-200 bg-white hover:shadow-slate-200/70"
        }`}
      >
        <Link
          to={`/products/${product.id}`}
          aria-label={`View ${product.name}`}
          className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden p-3 transition-colors duration-300 min-[400px]:p-4 sm:p-5 ${imageBackground}`}
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  localProductImages[product.id] || headphonesImg;
              }}
              className="relative z-10 h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className={`text-xs ${mutedText}`}>No image available</div>
          )}

          <span className="absolute left-2 top-2 z-20 max-w-[75%] truncate rounded-full bg-blue-600 px-2 py-1 text-[8px] font-bold tracking-wide text-white sm:left-4 sm:top-4 sm:px-3 sm:text-[10px]">
            {isAlternative ? "ALTERNATIVE" : product.tag}
          </span>

          {discount > 0 && (
            <span className="absolute bottom-2 left-2 z-20 rounded-md bg-emerald-500 px-2 py-1 text-[9px] font-bold text-white sm:bottom-4 sm:left-4 sm:px-2.5 sm:text-[10px]">
              {discount}% OFF
            </span>
          )}
        </Link>

        <button
          onClick={() => toggleWishlist(product)}
          aria-label={
            productIsWishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          aria-pressed={productIsWishlisted}
          className={`absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur-md transition-all sm:right-4 sm:top-4 sm:h-9 sm:w-9 ${
            productIsWishlisted
              ? "bg-rose-500 text-white"
              : "bg-white/90 text-slate-600 hover:bg-rose-500 hover:text-white"
          }`}
        >
          <Heart
            size={16}
            fill={productIsWishlisted ? "currentColor" : "none"}
          />
        </button>

        <div className="min-w-0 p-3 sm:p-5">
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-blue-500 sm:text-[11px]">
            {product.category}
          </p>

          <h2
            className={`mt-2 min-h-10 break-words text-sm font-semibold leading-5 sm:min-h-12 sm:text-base sm:leading-6 ${headingText}`}
          >
            <Link
              to={`/products/${product.id}`}
              className="transition-colors hover:text-blue-500"
            >
              {product.name}
            </Link>
          </h2>

          <p className={`mt-1 truncate text-[10px] sm:text-xs ${mutedText}`}>
            {product.brand}
          </p>

          <div className="mt-3 flex min-w-0 items-center gap-1.5">
            <Star
              size={13}
              fill="#F59E0B"
              className="shrink-0 text-amber-500"
            />

            <span className={`text-xs font-semibold ${headingText}`}>
              {product.rating || "New"}
            </span>

            <span className={`truncate text-[10px] sm:text-xs ${mutedText}`}>
              ({product.reviews} reviews)
            </span>
          </div>

          <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 sm:mt-4">
            <span className={`text-base font-bold sm:text-xl ${headingText}`}>
              ₹{product.price.toLocaleString("en-IN")}
            </span>

            {product.oldPrice > product.price && (
              <span
                className={`text-[10px] line-through sm:text-xs ${mutedText}`}
              >
                ₹{product.oldPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <p
            className={`mt-2 text-[10px] sm:text-xs ${
              product.stock > 0 ? "text-emerald-500" : "text-rose-500"
            }`}
          >
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </p>

          <div
            className={`mt-4 grid grid-cols-[1fr_auto] gap-2 border-t pt-3 sm:mt-5 sm:pt-4 ${
              isDark ? "border-white/10" : "border-slate-100"
            }`}
          >
            <button
              onClick={() => addToCart(product)}
              disabled={product.stock <= 0}
              className={`flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-[10px] font-semibold transition-all min-[400px]:text-xs sm:rounded-xl sm:gap-2 sm:px-3 sm:py-3 ${
                cartQuantity > 0
                  ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {cartQuantity > 0 ? (
                <>
                  <Check size={14} className="shrink-0" />
                  <span className="truncate">Added ({cartQuantity})</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={14} className="shrink-0" />
                  <span className="truncate">Add to Cart</span>
                </>
              )}
            </button>

            <button
              onClick={() => toggleWishlist(product)}
              aria-label={
                productIsWishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
              aria-pressed={productIsWishlisted}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors sm:h-11 sm:w-11 sm:rounded-xl ${
                productIsWishlisted
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-500"
                  : isDark
                    ? "border-white/10 text-slate-300 hover:border-rose-500/40 hover:text-rose-500"
                    : "border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-500"
              }`}
            >
              <Heart
                size={16}
                fill={productIsWishlisted ? "currentColor" : "none"}
              />
            </button>
          </div>
        </div>
      </article>
    );
  };

  // Reusable filters panel.
  const FilterPanel = () => (
    <div className="space-y-7 sm:space-y-8">
      <div className="flex items-center justify-between">
        <h2 className={`text-base font-bold ${headingText}`}>Filters</h2>

        <button
          onClick={clearFilters}
          className="text-xs font-semibold text-blue-500 hover:text-blue-600"
        >
          Clear all
        </button>
      </div>

      <div>
        <label
          className={`flex cursor-pointer items-center gap-3 text-sm font-medium ${headingText}`}
        >
          <input
            type="checkbox"
            checked={offerOnly}
            onChange={(event) => setOfferOnly(event.target.checked)}
            className="h-4 w-4 accent-blue-600"
          />
          <Tag size={16} className="text-emerald-500" />
          Show only offers
        </label>
      </div>

      <div>
        <h3 className={`mb-4 text-sm font-semibold ${headingText}`}>
          Categories
        </h3>

        <div className="space-y-3">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`block w-full text-left text-sm transition-colors ${
                category === item
                  ? "font-semibold text-blue-500"
                  : `${mutedText} hover:text-blue-500`
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`border-t pt-6 ${isDark ? "border-white/10" : "border-slate-100"}`}
      >
        <h3 className={`mb-4 text-sm font-semibold ${headingText}`}>Brand</h3>

        <div className="space-y-3">
          {brands.map((brand) => (
            <label
              key={brand}
              className={`flex cursor-pointer items-center gap-3 text-sm ${mutedText}`}
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="h-4 w-4 accent-blue-600"
              />
              {brand}
            </label>
          ))}
        </div>
      </div>

      <div
        className={`border-t pt-6 ${isDark ? "border-white/10" : "border-slate-100"}`}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className={`text-sm font-semibold ${headingText}`}>
            Maximum Price
          </h3>

          <span className="text-sm font-semibold text-blue-500">
            ₹{maxPrice.toLocaleString("en-IN")}
          </span>
        </div>

        <input
          type="range"
          min="0"
          max="50000"
          step="500"
          value={Math.min(maxPrice, 50000)}
          onChange={(event) => setMaxPrice(Number(event.target.value))}
          className="w-full cursor-pointer accent-blue-600"
        />

        <div className={`mt-2 flex justify-between text-xs ${mutedText}`}>
          <span>₹0</span>
          <span>₹50,000</span>
        </div>
      </div>

      <div
        className={`border-t pt-6 ${isDark ? "border-white/10" : "border-slate-100"}`}
      >
        <h3 className={`mb-4 text-sm font-semibold ${headingText}`}>
          Customer Rating
        </h3>

        <div className="space-y-3">
          {[4, 3, 2].map((rating) => (
            <button
              key={rating}
              onClick={() => setMinRating(minRating === rating ? 0 : rating)}
              className={`flex items-center gap-2 text-sm ${
                minRating === rating ? "text-blue-500" : mutedText
              }`}
            >
              <span className="flex items-center gap-1">
                {rating}+ <Star size={14} fill="currentColor" />
              </span>

              {minRating === rating && (
                <span className="text-xs">(Selected)</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const hasVaniSearch =
    searchParams.has("search") ||
    searchParams.has("category") ||
    searchParams.has("maxPrice") ||
    searchParams.has("includeAbove");

  const isNewArrivals = searchParams.get("sort") === "newest";
  const isOffersPage = searchParams.get("offers") === "true";

  return (
    <main
      className={`min-h-screen w-full min-w-0 overflow-x-clip transition-colors duration-300 ${
        isDark ? "bg-[#0A1020]" : "bg-[#F8FAFD]"
      }`}
    >
      {/* PAGE HEADER */}

      <section className="mx-auto w-full max-w-7xl min-w-0 px-4 pb-7 pt-8 sm:px-8 sm:pb-8 sm:pt-10 lg:px-10">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-500 sm:text-xs">
          Discover your next favourite
        </p>

        <div className="flex min-w-0 flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="min-w-0">
            <h1
              className={`text-2xl font-bold tracking-tight min-[400px]:text-3xl sm:text-4xl ${headingText}`}
            >
              {isOffersPage
                ? "Exclusive Offers"
                : isNewArrivals
                  ? "New Arrivals"
                  : "Explore Products"}
            </h1>

            <p
              className={`mt-3 max-w-xl text-xs leading-6 sm:text-sm ${mutedText}`}
            >
              {isOffersPage
                ? "Discover products with special discounts and great deals."
                : isNewArrivals
                  ? "Explore the latest additions to the VayuKart collection."
                  : "Find the right products for your everyday needs, all in one place."}
            </p>
          </div>

          <div
            className={`flex h-11 w-full min-w-0 items-center gap-3 rounded-xl border px-3 sm:h-12 sm:px-4 md:max-w-sm ${surface}`}
          >
            <Search size={18} className={`shrink-0 ${mutedText}`} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products, brands..."
              className={`w-full min-w-0 bg-transparent text-xs outline-none sm:text-sm ${
                isDark
                  ? "text-white placeholder:text-slate-500"
                  : "text-slate-900 placeholder:text-slate-400"
              }`}
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="shrink-0"
              >
                <X size={16} className={mutedText} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* PRODUCTS */}

      <section className="mx-auto w-full max-w-7xl min-w-0 px-4 pb-12 sm:px-8 sm:pb-20 lg:px-10">
        {hasVaniSearch && (
          <div
            className={`mb-6 flex items-start gap-3 rounded-xl border p-3 sm:mb-7 sm:rounded-2xl sm:p-4 ${
              isDark
                ? "border-blue-400/20 bg-blue-500/10"
                : "border-blue-100 bg-blue-50"
            }`}
          >
            <Sparkles className="mt-0.5 shrink-0 text-blue-500" size={20} />

            <div className="min-w-0">
              <p className={`text-sm font-semibold ${headingText}`}>
                VANI found products for you!
              </p>

              <p className={`mt-1 text-xs leading-5 ${mutedText}`}>
                Showing {search || category} products
                {searchParams.has("maxPrice")
                  ? ` within ₹${maxPrice.toLocaleString("en-IN")}`
                  : ""}
                .
              </p>
            </div>
          </div>
        )}

        {/* ACTIVE FILTER INDICATORS */}

        {(offerOnly || isNewArrivals) && (
          <div className="mb-5 flex flex-wrap gap-2">
            {offerOnly && (
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-500">
                <Tag size={14} />
                Offers only
                <button
                  onClick={() => {
                    setOfferOnly(false);
                    setSearchParams((previous) => {
                      const next = new URLSearchParams(previous);
                      next.delete("offers");
                      return next;
                    });
                  }}
                  aria-label="Remove offers filter"
                >
                  <X size={14} />
                </button>
              </span>
            )}

            {isNewArrivals && (
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-500">
                <Clock3 size={14} />
                Newest first
              </span>
            )}
          </div>
        )}

        {/* TOOLBAR */}

        <div className="mb-5 flex min-w-0 flex-wrap items-center justify-between gap-3 sm:mb-6 sm:gap-4">
          <p className={`text-xs sm:text-sm ${mutedText}`}>
            Showing{" "}
            <span className={`font-semibold ${headingText}`}>
              {filteredProducts.length}
            </span>{" "}
            products
          </p>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-xs sm:px-3 sm:text-sm lg:hidden ${surface}`}
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <div
              className={`flex min-w-0 items-center gap-1.5 rounded-lg border px-2 py-2 sm:gap-2 sm:px-3 ${surface}`}
            >
              <ArrowUpDown size={14} className={`shrink-0 ${mutedText}`} />

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className={`w-full max-w-[125px] bg-transparent text-[11px] outline-none sm:max-w-[155px] sm:text-sm ${
                  isDark ? "text-white" : "text-slate-700"
                }`}
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid min-w-0 gap-5 lg:grid-cols-[235px_minmax(0,1fr)] lg:gap-7">
          {/* DESKTOP FILTERS */}

          <aside
            className={`hidden h-fit rounded-2xl border p-6 lg:sticky lg:top-24 lg:block ${surface}`}
          >
            <FilterPanel />
          </aside>

          <div className="min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div
                    key={item}
                    className={`h-[280px] animate-pulse rounded-xl border sm:h-[380px] sm:rounded-2xl ${
                      isDark
                        ? "border-white/10 bg-[#111A2D]"
                        : "border-slate-200 bg-slate-100"
                    }`}
                  />
                ))}
              </div>
            ) : apiError ? (
              <div
                className={`rounded-2xl border px-5 py-14 text-center sm:px-6 sm:py-20 ${surface}`}
              >
                <h3 className={`text-base font-bold sm:text-lg ${headingText}`}>
                  Unable to load products
                </h3>

                <p className={`mt-2 text-xs sm:text-sm ${mutedText}`}>
                  {apiError}
                </p>

                <button
                  onClick={() => window.location.reload()}
                  className="mt-5 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Try Again
                </button>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div
                className={`rounded-2xl border px-5 py-14 text-center sm:px-6 sm:py-20 ${surface}`}
              >
                <Search size={30} className={`mx-auto mb-4 ${mutedText}`} />

                <h3 className={`text-base font-bold sm:text-lg ${headingText}`}>
                  {offerOnly
                    ? "No discounted products found"
                    : "No products found"}
                </h3>

                <p className={`mt-2 text-xs sm:text-sm ${mutedText}`}>
                  Try changing your search or filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-5 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* ABOVE BUDGET ALTERNATIVES */}

            {!loading &&
              !apiError &&
              includeAboveBudget &&
              alternativeProducts.length > 0 && (
                <section className="mt-10 sm:mt-12">
                  <div className="mb-5 sm:mb-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-500 sm:text-xs">
                      A little above your budget
                    </p>

                    <h2
                      className={`mt-2 text-lg font-bold sm:text-xl ${headingText}`}
                    >
                      More options worth exploring
                    </h2>

                    <p className={`mt-2 text-xs sm:text-sm ${mutedText}`}>
                      These products are slightly above your selected budget.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                    {alternativeProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isAlternative
                      />
                    ))}
                  </div>
                </section>
              )}
          </div>
        </div>
      </section>

      {/* MOBILE FILTER DRAWER */}

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <button
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/55 backdrop-blur-[2px]"
          />

          <div
            className={`absolute bottom-0 left-0 top-0 flex w-[min(88%,360px)] flex-col shadow-2xl ${
              isDark ? "bg-[#0E1729]" : "bg-white"
            }`}
          >
            <div
              className={`flex shrink-0 items-center justify-between border-b p-5 ${
                isDark ? "border-white/10" : "border-slate-100"
              }`}
            >
              <div>
                <h2 className={`text-lg font-bold ${headingText}`}>
                  Refine Products
                </h2>

                <p className={`mt-1 text-xs ${mutedText}`}>
                  Customize your search
                </p>
              </div>

              <button
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className={`rounded-full p-2 ${
                  isDark ? "bg-white/10" : "bg-slate-100"
                }`}
              >
                <X size={18} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <FilterPanel />
            </div>

            <div
              className={`shrink-0 border-t p-4 ${
                isDark
                  ? "border-white/10 bg-[#0E1729]"
                  : "border-slate-100 bg-white"
              }`}
            >
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Show {filteredProducts.length} Products
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default Products;
